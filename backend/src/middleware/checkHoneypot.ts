import type { RequestHandler } from "express";

export const checkHoneypot: RequestHandler = (req, res, next) => {
  if (req.body?.website) {
    res.status(201).json({
      message: "Form created",
      form: {},
    });

    return;
  }

  next();
};
