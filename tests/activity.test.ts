import {
  describe,
  it,
  expect,
  beforeEach,
  afterAll,
} from "vitest";

import request from "supertest";
import {app} from "../src/app.js";
import { prisma } from "../src/db/client.js";

const URL = "/api/activity";

const activity = {
  title: "Coding",
  date: "2026-12-21",
  minutes: 60,
};

beforeEach(async () => {
  if (
    process.env.NODE_ENV !== "test" ||
    !process.env.DATABASE_URL ||
    new globalThis.URL(process.env.DATABASE_URL)
      .pathname !== "/daylog_test"
  ) {
    throw new Error("Unsafe test database");
  }

  await prisma.activity.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /activity", () => {
  it("creates a valid activity", async () => {
    const res = await request(app)
      .post(URL)
      .send(activity);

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
    expect(res.body.data[0].title).toBe("Coding");
  });

  it("returns an empty array", async () => {
    const res = await request(app).get(URL);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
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

    const res = await request(app)
      .get(`${URL}/daily`)
      .query({ date: activity.date });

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

    const res = await request(app)
      .get(`${URL}/daily`)
      .query({ date: activity.date });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("returns an empty summary without activities", async () => {
    const res = await request(app)
      .get(`${URL}/daily`)
      .query({ date: activity.date });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("rejects a missing date", async () => {
    const res = await request(app)
      .get(`${URL}/daily`);

    expect(res.status).toBe(400);
  });
});