// Forward rejected async controller promises to the global error handler.
const asyncHandler = (controller) => (req, res, next) => {
  Promise.resolve(controller(req, res, next)).catch(next);
};

export default asyncHandler;
