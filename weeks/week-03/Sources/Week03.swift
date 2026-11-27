// Week 3 — Memory: ARC, retain cycles, weak and unowned
//
// Practice (written by hand):
//   - Three retain cycles on purpose: a stored closure capturing `self`,
//     a delegate, and a parent-child relationship.
//   - A `deinit` with a `print` in each class, to see when it never runs.
//   - Then break each cycle with the right tool (`[weak self]`, `weak`,
//     `unowned`) and explain in notes.md why you chose it.
//
// Delete these comments once your code is in place.
