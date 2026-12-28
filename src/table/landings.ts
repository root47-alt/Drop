/** Numbers that are on their way to where they count. */
export class Landings {
  private last: Promise<void> = Promise.resolve();

  /**
   * `land` is called when this one arrives, but never before those that started earlier have landed.
   * In a hurry the last one can be there first, and an old sum would be the last thing one sees.
   */
  expect(flight: Promise<void>, land: () => void): void {
    this.last = Promise.all([this.last, flight]).then(land);
  }

  /** Nothing is in the air any more. */
  get all(): Promise<void> {
    return this.last;
  }
}
