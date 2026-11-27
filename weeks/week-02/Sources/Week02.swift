// Week 2 — Value vs reference semantics and copy-on-write
//
// Practice: a value type of your own with copy-on-write.
//
// Write it here by hand. AI only reviews, it doesn't write the code.
// Suggested shape (from the plan):
//   - A `struct` (for example `TransactionLog`) whose data lives in a
//     `private final class` storage.
//   - Every mutating method checks `isKnownUniquelyReferenced(&storage)`
//     and copies the storage only when it's shared.
//
// Delete these comments once your type is in place.
