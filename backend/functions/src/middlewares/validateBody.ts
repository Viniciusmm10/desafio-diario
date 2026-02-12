
import * as express from 'express';

export const validateBody = (requiredFields: string[]) => {
  return (req: any, res: any, next: any) => {
    const missingFields = requiredFields.filter(
      field => req.body[field] === undefined || req.body[field] === null
    );

    if (missingFields.length > 0) {
      res.status(400).json({
        error: 'Validation Error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
      return;
    }

    next();
  };
};
