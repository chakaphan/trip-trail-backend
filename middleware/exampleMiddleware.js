// Example middleware
const exampleMiddleware = (req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
};

module.exports = exampleMiddleware;
