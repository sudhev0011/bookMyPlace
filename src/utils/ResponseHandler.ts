import { Response } from "express";
import HTTP_STATUS from "./httpStatusCodes.js";

class ResponseHandler {

  static success(
    res: Response,
    message: string = 'Success',
    status_code: number = HTTP_STATUS.OK,
    data: any = null
  ) {
    return res.status(status_code).json({
      success: true,
      message,
      data,
    });
  }

  static error(
    res: Response,
    message: string = 'Something went wrong',
    status_code: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    error: any = null
  ) {
    const payload: any = {
      success: false,
      message,
    };
    if (Array.isArray(error)) {
      payload.errors = error;
    } else if (error && typeof error === 'object' && 'errors' in error) {
      payload.errors = error.errors;
    } else if (error) {
      payload.error = error?.message || error;
    }
    return res.status(status_code).json(payload);
  }
}

export default ResponseHandler;
