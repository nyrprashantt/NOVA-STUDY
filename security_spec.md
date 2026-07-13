# Security Specification for Nova Learn Genius

## 1. Data Invariants
- Only verified administrators (`admin@novalearn.com` or `pratikmaurya019@gmail.com`) are permitted to write, update, or delete classes, subjects, chapters, notes, pdfs, quizzes, and announcements.
- Registered students can read classes, subjects, chapters, notes, pdfs, quizzes, and announcements.
- Students can only read and write their own student progress profile (`/users/{userId}`) and their own bookmarks (`/bookmarks/{bookmarkId}`). Identity integrity must be programmatically enforced (`request.auth.uid == userId`).
- All numeric limits, string length checks, and server-side timestamps (`request.time`) are verified during write operations.

## 2. The Dirty Dozen (Malicious Payloads)
1. **Unauthenticated Class Creation**: Attempt to add a Class document without being signed in.
2. **Student Subject Hijack**: Attempt to delete or edit a Subject document as a non-admin student.
3. **Privilege Escalation**: Attempt to set `xp: 999999` or modify another student's profile inside `/users/`.
4. **ID Poisoning in Notes**: Attempt to create a Note with a 50KB ID.
5. **Ghost Field Injection in Notes**: Attempt to insert `isPremium: true` or custom fields into note updates.
6. **Self-Assigned Bookmark**: Attempt to create a bookmark for someone else's user ID.
7. **Bypassing Timestamp Validation**: Trying to set `createdAt` manually rather than using `request.time`.
8. **Malicious Announcement Post**: A normal student attempting to post or delete a global pinned announcement.
9. **Illegal Quiz Question Deletion**: Modifying or removing questions from a quiz without admin rights.
10. **Shadow Key Injections in User Profiles**: Forging arbitrary fields during user initialization.
11. **Negative XP Update**: Setting student XP to negative values.
12. **Blanket Query Scraping**: Attempting to read bookmarks of other users.

## 3. Production Rules Structure
Our Firestore security rules will enforce:
- Master Gate pattern matching parents.
- Standalone `isValid[Entity]` validation helpers.
- String size, array bounds, and regex validation patterns.
- Proper evaluation order (Denial of Wallet).
