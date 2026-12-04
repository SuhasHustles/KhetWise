export class PredictionError extends Error {
  constructor(title, message, detail) {
    super(message)
    this.name = 'PredictionError'
    this.title = title
    this.detail = detail
  }
}
