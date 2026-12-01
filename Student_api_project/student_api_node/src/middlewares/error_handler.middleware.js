const error_handler = (err, req, res, next) => {
  console.error(err);
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_UNEXPECTED_FILE"
        ? `Unexpected file field '${err.field}'. Use 'profile_image'.`
        : err.message;
    return res.status(400).json({
      success: false,
      message
    });
  }
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`
    });
  }
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", ")
    });
  }
  const statusCode = err.statusCode || err.http_code || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "internal server error." : err.message
  });
};
module.exports = { error_handler };