# Swift Senior Question Bank

Source: baseline mock interview, November 19, 2026. Base score: 3.4/10.

---

## 1. Value semantics vs reference semantics

**Question:** What's the difference between value semantics and reference semantics in Swift?
**My answer:** The main difference is how the data is copied and shared when assigning a value to a new variable or passing it to a function. With value semantics, each variable gets its own independent value. Changes to one copy don't affect the others. On the other hand, reference semantics means multiple references can point to the same instance. This means that modifying the instance through one reference is visible through all the other references.
**Mistake I made:** The definition was fine, but I swapped which types are value types and which are reference types.

## 2. Value types and reference types in Swift

**Question:** Which Swift types are value types and which are reference types? Where do `Int`, `String`, `Array` and `Dictionary` fit?
**My answer:** Structs, enums and tuples are value types, Int, String, Bool, Array & Dictionary are structs, so they are value types. Class, actor and closures are reference types.

## 3. Inheritance

**Question:** Which kinds of types in Swift support inheritance?
**My answer:** Reference types, specifically Classes
**Mistake I made:** I said value types can inherit.

## 4. Mutating methods

**Question:** A `struct Counter` has a method that increments a stored property `count`. What do you need to write for it to compile, and why does Swift require it?
**My answer:** You need to add the "mutating" keyword to the method declaration. In a value type like a struct, self is immutable by default inside instance methods. The "mutating" keyword allows the method to modify the instance's properties or replace the entire instance. That's also why mutating methods can only be called on a variable instance, not on a constant one.
**Mistake I made:** I said `@Mutable` on the property. The real keyword is `mutating`, and it goes on the method.

## 5. Class vs struct

**Question:** Give one real case where you'd choose a `class` over a `struct`.
**My answer:** Generally you should use struct by default, and only use class in case you need a specific class feature for example if you need identity creating a SessionManager or a Global app property that must be the exact same object so we can compare it with "===" identity operator. Other possible class usages are if you need to inherit or do a specific process during deinit.
**Mistake I made:** I said "when I need to modify every property". The real reasons are identity, `deinit`, inheritance and Objective-C/UIKit interop.

## 6. Copy-on-write

**Question:** What is copy-on-write? Which types get it automatically, and how would you add it to a type of your own?
**My answer:** It's when you create a new value from a type like String, Dictionary, Array or Set and to optimize memory usage Swift under the hood doesn't create a real copy but shares the same underlying buffer. Only when one of those variables is updated Swift creates an actual copy of the data. To implement it in our own custom struct, we store the data inside a private final class and check isKnownUniquelyReferenced(&storage) before any mutation, creating a new copy of that storage class only if it's shared by multiple references.
**Mistake I made:** I didn't answer.

## 7. ARC

**Question:** How does ARC work, and which kinds of types does it apply to?
**My answer:** ARC stands for Automatic Reference Counting. It's Swift's memory management mechanism for class instances. It automatically tracks strong references to an instance. When a strong reference is removed, the count decreases. When the strong reference count drops to zero, ARC automatically deallocates the instance and releases its memory. However, strong reference cycles can prevent the reference count from reaching zero, which is why Swift provides weak and unowned references.
**Mistake I made:** Mostly right, but not precise: it counts strong references to class instances.

## 8. Retain cycles

**Question:** A view model stores a closure that captures `self` strongly. After setting the variable to `nil`, is the instance deallocated? Why?
**My answer:** No, because doing that you have generated a retain cycle of itself so the counter will always be at least one, self owns the closure, and the closure captures self strongly. You need to add a [weak self] into the closure with an unwrapping like guard let or if let depending on the situation to ensure that the instance is deallocated and nothing crashes.
**Mistake I made:** None. I got it right, but I need to say it in clearer English.

## 9. Capture lists (live code)

**Question:** Rewrite `bind()` so the instance gets deallocated. Write the actual Swift.

```swift
func bind() {
    onUpdate = {
        print(self.name)
    }
}
```

**My answer:**

```swift
func bind() {
    onUpdate = { [weak self] in // We create a weak reference to self that can be easily deallocated once nothing else is using it
        guard let self = self else { return } // Ensure if self actually exists, in case it doesn't app wont crash but stops function execution
        print(self.name)
    }
}
```

**Mistake I made:** I wrote `{ weak self in` without brackets, which doesn't compile. In prose I also said to put `weak` on the function declaration.

## 10. weak vs unowned

**Question:** What's the difference between `weak` and `unowned`? When would you use each?
**My answer:** Both weak and unowned references prevent retain cycles because they don't increase the strong reference count of the referenced instance. The main difference is how they behave when the referenced instance is deallocated. A weak reference is always optional and is automatically set to nil when the referenced instance is deallocated. An unowned reference is non-optional and assumes that the referenced instance will outlive the object holding the reference. Accessing it after the referenced instance has been deallocated causes a runtime crash. I generally prefer weak when the lifetime of the referenced object is uncertain, such as with delegates or asynchronous closures. I use unowned only when the lifetime relationship is guaranteed by the ownership model, such as a credit card referencing its customer, where the customer is guaranteed to outlive the card.
**Mistake I made:** Good intuition, but Swift has no "null pointer exception". Accessing a deallocated `unowned` reference crashes the app.

## 11. Data races

**Question:** What is a data race? What can happen when several `Task`s read and write the same dictionary at the same time?
**My answer:** A data race happens when multiple concurrent tasks or threads access the same mutable memory location at the same time, at least one is a write, and there is no synchronization to coordinate them. In Swift a data race is undefined behavior, which means the compiler and runtime make no guarantees about what happens next.
**Mistake I made:** Partial. I didn't mention that at least one access must be a write, or that it can crash, not just give a wrong value.

## 12. Actors

**Question:** What is an `actor`? What is `@MainActor`?
**My answer:** An actor is a reference type in Swift that protects its mutable state from data races by isolating access to its properties and methods. Actors process isolated access serially, but they are reentrant. This means other tasks can access the actor while an isolated function is suspended at an await point. @MainActor is a global actor that isolates code to the main actor. It's typically used for UI updates, such as updating SwiftUI state or interacting with UIKit components. Unlike a regular actor, MainActor is associated with the main thread, making it suitable for UI-related operations.
**Mistake I made:** I said an actor is like a thread. It isn't.

## 13. Fixing a data race with an actor (live code)

**Question:** Make this type safe to use from several `Task`s with modern Swift concurrency. Show how the call sites change.

```swift
final class TokenStore {
    private var tokens: [String: String] = [:]
    func save(_ token: String, for user: String) { tokens[user] = token }
    func token(for user: String) -> String? { tokens[user] }
}
```

**My answer:**

```swift
actor TokenStore { // Instead of using class which can produce a data race, we use an actor that guarantees to use data synchronization properly
    private var tokens: [String: String] = [:]
    func save(_ token: String, for user: String) { tokens[user] = token }
    func token(for user: String) -> String? { tokens[user] }
}

// Previously we just called these methods directly, but now outside the actor we need to call them with await;

let store = TokenStore()
await store.save("abc123", for: "Claude") // Because we're crossing the actor isolation boundary and the actor could be busy executing another operation the task must be able to suspend until it gets its turn
let token = await store.token(for: "Claude")
let tokenless = await store.token(for: "Mauro")
```

**Mistake I made:** I couldn't write it.

## 14. Time complexity (Big-O)

**Question:** What is time complexity, and how do you express it?
**My answer:** Time complexity measures how the number of operations an algorithm performs grows as the size of its input (n) increases, and it is most commonly expressed using Big O notation.
**Mistake I made:** I didn't know the term.

## 15. Complexity of the totals-per-category function

**Question:** What's the time and space complexity of grouping `[Transaction]` by category with a dictionary and then sorting the totals? Break it down by step.
**My answer:** Pending: study Big-O first.
**Mistake I made:** I didn't answer.

## 16. Representing money

**Question:** In a banking app, would you use `Double` for amounts? What would you use instead, and why?
**My answer:** I would never use Double for monetary amount in a banking or financial app because it uses binary floating-point math that cannot accurately represent common decimal fractions and can produce errors like 0.1 + 0.2 = 0.30000000000000004, leading to silent rounding errors. Instead, I would use Decimal which performs base-10 arithmetic with up to 38 digits of precision ensuring exact calculations for balances, taxes, interest etc.
**Mistake I made:** I said `Float`, which is even less precise than `Double`.

---

## English: phrases to fix

| I said            | Say instead                  |
| ----------------- | ---------------------------- |
| by the other side | on the other hand            |
| Due the           | Due to                       |
| in difference of  | unlike                       |
| it's own          | its own                      |
| Didn't understood | I didn't understand          |
| envolved          | involved                     |
| jajaja            | (leave it out in interviews) |
