// An error we throw on purpose, with the HTTP status to send back and,
// optionally, a per-field message map such as { company: "Company is required." }.
export default class AppError extends Error {
  constructor(message, status = 500, errors) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.errors = errors;
  }
}
