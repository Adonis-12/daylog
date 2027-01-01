import { describe, it, expect } from "vitest";
import "./database.js";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db/client.js";

const URL = "/api/activity";

const activity = {
  title: "Coding",
  date: "2026-12-21",
  minutes: 60,
};
it("distinguishes unknown routes from missing activities", async () => {
  await request(app).get("/api/unknown").expect(404, {
    success: false,
    errorName: "RouteNotFound",
    message: "Route not found",
  });
});

it("reports API health", async () => {
  await request(app)
    .get("/api/health")
    .expect(200, { success: true, data: { status: "ok" } });
});

it("creates a group at the API name limit", async () => {
  const name = "a".repeat(80);
  const res = await request(app).post("/api/group").send({ name }).expect(201);
  try {
    expect(res.body.data.name).toBe(name);
    expect(res.body.success).toBe(true);
    const groups = await request(app).get("/api/group").expect(200);
    expect(groups.body.success).toBe(true);
    expect(groups.body.data).toContainEqual(res.body.data);
  } finally {
    await prisma.group.delete({ where: { id: res.body.data.id } });
  }
});

it("rejects oversized group names", async () => {
  await request(app)
    .post("/api/group")
    .send({ name: "a".repeat(81) })
    .expect(400);
});

it("returns JSON for malformed requests", async () => {
  await request(app)
    .post(URL)
    .type("json")
    .send("{")
    .expect(400, { success: false, message: "Invalid JSON" });
});

it("rejects minutes outside the database integer range", async () => {
  await request(app)
    .post(URL)
    .send({ ...activity, minutes: 2147483648 })
    .expect(400);
});

it("updates and deletes an activity, returning 404 once removed", async () => {
  const created = await request(app).post(URL).send(activity).expect(201);
  expect(created.body.success).toBe(true);
  const path = URL + "/" + created.body.data.id;
  await request(app).patch(path).send({}).expect(400);
  const updated = await request(app).patch(path).send({ minutes: 5 }).expect(200);
  expect(updated.body.data.minutes).toBe(5);
  expect(updated.body.success).toBe(true);
  await request(app).delete(path).expect(204);
  const missing = { success: false, errorName: "ActivityNotFound", message: "Activity not found" };
  await request(app).delete(path).expect(404, missing);
  await request(app).patch(path).send({ minutes: 10 }).expect(404, missing);
});

describe("activity mutations", () => {
  async function seed() {
    return prisma.activity.create({ data: { ...activity, date: new Date(activity.date) } });
  }

  it("moves a session to leap day, trims its title and preserves omitted fields", async () => {
    const row = await seed();
    const date = "2028-02-29";
    await request(app)
      .patch(URL + "/" + row.id)
      .send({ date, title: "  Reading " })
      .expect(200, {
        success: true,
        data: { id: row.id, title: "Reading", minutes: 60, date: "2028-02-29T00:00:00.000Z" },
      });
    await request(app)
      .get(URL + "/daily")
      .query({ date: activity.date })
      .expect(200, { success: true, data: [] });
    await request(app)
      .get(URL + "/daily")
      .query({ date })
      .expect(200, { success: true, data: [{ title: "Reading", sessions: 1, totalMinutes: 60 }] });
  });

  it("deletes only the requested row and sends no content", async () => {
    const first = await seed();
    const second = await seed();
    const res = await request(app)
      .delete(URL + "/" + first.id)
      .expect(204);
    expect(res.text).toBe("");
    expect(await prisma.activity.findMany()).toEqual([second]);
  });
});

describe("POST /activity", () => {
  it("creates a valid activity", async () => {
    const res = await request(app).post(URL).send(activity);

    expect(res.status).toBe(201);
    expect(await prisma.activity.count()).toBe(1);
  });

  it("rejects negative minutes", async () => {
    const res = await request(app)
      .post(URL)
      .send({ ...activity, minutes: -10 });

    expect(res.status).toBe(400);
    expect(await prisma.activity.count()).toBe(0);
  });

  it("rejects invalid calendar dates", async () => {
    const res = await request(app)
      .post(URL)
      .send({ ...activity, date: "2026-02-30" });

    expect(res.status).toBe(400);
  });
});

describe("GET /activity", () => {
  it("returns existing activities", async () => {
    await request(app).post(URL).send(activity);

    const res = await request(app).get(URL);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].title).toBe("Coding");
  });

  it("returns an empty array", async () => {
    const res = await request(app).get(URL);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });
});

describe("GET /activity/weekly", () => {
  const weeklyUrl = `${URL}/weekly`;
  const dates = [
    "2026-12-21",
    "2026-12-22",
    "2026-12-23",
    "2026-12-24",
    "2026-12-25",
    "2026-12-26",
    "2026-12-27",
  ];

  const day = (date: string, sessions = 0, minutes = 0) => ({
    date,
    sessions,
    minutes,
  });

  async function seed(...entries: [string, number][]) {
    await prisma.activity.createMany({
      data: entries.map(([date, minutes]) => ({
        title: activity.title,
        date: new Date(date),
        minutes,
      })),
    });
  }

  async function getReport(date: string) {
    const res = await request(app).get(weeklyUrl).query({ date }).expect(200);
    expect(res.body.success).toBe(true);
    return res.body.data;
  }

  it("returns seven zero-filled days for an empty week", async () => {
    expect(await getReport("2026-12-23")).toEqual({
      startDate: "2026-12-21",
      endDate: "2026-12-27",
      activeDays: 0,
      mostProductiveDay: null,
      totalSessions: 0,
      totalMinutes: 0,
      dailyBreakdown: dates.map((date) => day(date)),
    });
  });

  it("combines same-day sessions and sums across days", async () => {
    await seed(["2026-12-23", 15], ["2026-12-21", 60], ["2026-12-21", 30]);
    const report = await getReport("2026-12-21");
    expect(report.totalSessions).toBe(3);
    expect(report.totalMinutes).toBe(105);
    expect(report.dailyBreakdown).toEqual([
      day("2026-12-21", 2, 90),
      day("2026-12-22"),
      day("2026-12-23", 1, 15),
      ...dates.slice(3).map((date) => day(date)),
    ]);
  });

  it("treats Sunday as the last day of the requested week", async () => {
    await seed(["2026-12-27", 45]);
    const report = await getReport("2026-12-27");
    expect(report.startDate).toBe("2026-12-21");
    expect(report.endDate).toBe("2026-12-27");
    expect(report.dailyBreakdown[6]).toEqual(day("2026-12-27", 1, 45));
  });

  it("keeps days in order across month and year boundaries", async () => {
    await seed(["2026-12-31", 20], ["2027-01-01", 35]);
    expect(await getReport("2027-01-01")).toEqual({
      startDate: "2026-12-28",
      endDate: "2027-01-03",
      activeDays: 2,
      mostProductiveDay: { date: "2027-01-01", minutes: 35, sessions: 1 },
      totalSessions: 2,
      totalMinutes: 55,
      dailyBreakdown: [
        day("2026-12-28"),
        day("2026-12-29"),
        day("2026-12-30"),
        day("2026-12-31", 1, 20),
        day("2027-01-01", 1, 35),
        day("2027-01-02"),
        day("2027-01-03"),
      ],
    });
  });

  it("includes Monday and Sunday but excludes both adjacent days", async () => {
    await seed(["2026-12-20", 100], ["2026-12-21", 10], ["2026-12-27", 25], ["2026-12-28", 200]);
    const report = await getReport("2026-12-24");
    expect(report.totalSessions).toBe(2);
    expect(report.totalMinutes).toBe(35);
    expect(report.dailyBreakdown).toEqual([
      day("2026-12-21", 1, 10),
      ...dates.slice(1, 6).map((date) => day(date)),
      day("2026-12-27", 1, 25),
    ]);
  });
});

describe("GET /activity/daily", () => {
  it("aggregates multiple sessions correctly", async () => {
    await prisma.activity.createMany({
      data: [
        {
          title: "Coding",
          minutes: 60,
          date: new Date(activity.date),
        },
        {
          title: "Coding",
          minutes: 30,
          date: new Date(activity.date),
        },
      ],
    });

    const res = await request(app).get(`${URL}/daily`).query({ date: activity.date });
    expect(res.body.success).toBe(true);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([
      {
        title: "Coding",
        sessions: 2,
        totalMinutes: 90,
      },
    ]);
  });

  it("excludes activities from other dates", async () => {
    await prisma.activity.create({
      data: {
        title: "Coding",
        minutes: 60,
        date: new Date("2026-12-20"),
      },
    });

    const res = await request(app).get(`${URL}/daily`).query({ date: activity.date });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("returns an empty summary without activities", async () => {
    const res = await request(app).get(`${URL}/daily`).query({ date: activity.date });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("rejects a missing date", async () => {
    const res = await request(app).get(`${URL}/daily`);

    expect(res.status).toBe(400);
  });
});
