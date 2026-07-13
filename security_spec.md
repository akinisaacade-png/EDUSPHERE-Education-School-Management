# Security Specifications & Rules Testing (TDD)

## 1. Data Invariants

Our school management platform, **EduSphere Management Academy**, implements strict data invariants to maintain absolute security:
- **School Profile Settings**: Read and write access is restricted to authenticated users. Only authenticated admins may update the profile.
- **User Document Boundaries**: An authenticated client can only read or write their own user profile document matching their authenticated `request.auth.uid`.
- **Identity Integrity**: All documents stored in collections like `students`, `teachers`, `guardians` must ensure that users cannot spoof other user identities.
- **Audit Logging and Immutable Integrity**: Documents in `auditLogs` must be write-only (created, never edited or deleted) and must represent true activities.
- **Strict Size/Type Limits**: No field should allow arbitrary large size payloads (e.g. limit all string fields to a reasonable size such as 5000 characters).

---

## 2. The "Dirty Dozen" Payloads

Here are twelve highly malicious payloads designed to breach our system’s Identity, Integrity, and State boundaries. The firestore security rules must synchronously deny all of them.

### [ID-SPOOF-01] Malicious Profile Identity Hijacking
*   **Attack Vector**: Attacker attempts to update user profile document `users/victim-uid` to set their own role or subscription status.
*   **Target Collection**: `/users/victim-uid`
*   **Malicious Payload**:
    ```json
    {
      "id": "victim-uid",
      "role": "Admin",
      "isSubscribed": true,
      "plan": "yearly"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` since `request.auth.uid` is `attacker-uid`.

### [ID-SPOOF-02] Student Record Hijacking by External Actor
*   **Attack Vector**: Attacker attempts to inject custom grades or points into a student's document directly.
*   **Target Collection**: `/students/student-123`
*   **Malicious Payload**:
    ```json
    {
      "id": "student-123",
      "name": "Attacker Hack",
      "points": 99999,
      "status": "Active"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` since attacker is not the authorized owner or teacher.

### [STATE-SHORTCUT-01] Unearned Premium Upgrade
*   **Attack Vector**: Client directly overrides their subscription status in the database to unlock premium features without going through Stripe Webhook.
*   **Target Collection**: `/users/attacker-uid`
*   **Malicious Payload**:
    ```json
    {
      "id": "attacker-uid",
      "isSubscribed": true,
      "plan": "yearly",
      "subscriptionId": "sub_fake_hacked_id_123"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` because clients cannot self-modify their own subscription fields (`isSubscribed`, `plan`, `subscriptionId`).

### [POISON-01] Denial-of-Wallet Long Name Injection
*   **Attack Vector**: Malicious user uploads a massive 10MB string as student name to inflate database storage costs.
*   **Target Collection**: `/students/student-456`
*   **Malicious Payload**:
    ```json
    {
      "id": "student-456",
      "name": "[A string of 1,000,000 characters...]"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` because the `.size()` of `name` must be `<= 200` characters.

### [POISON-02] Timetable Slot Injection with Path Poisoning ID
*   **Attack Vector**: Injection of timetable slots with random, extremely long IDs or invalid format path parameters.
*   **Target Path**: `/timetable_slots/junk%20char$#@*`
*   **Malicious Payload**:
    ```json
    {
      "id": "junk%20char$#@*",
      "classSectionId": "c-grade12",
      "dayOfWeek": "Monday",
      "period": 1,
      "subjectId": "Algebra"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` because IDs must conform to `isValidId()` regex rules.

### [INTEGRITY-01] Unauthorized Audit Log Overwrite
*   **Attack Vector**: User attempts to update or delete an audit log to cover up malicious database activities.
*   **Target Collection**: `/auditLogs/log-123`
*   **Malicious Payload**:
    ```json
    {
      "id": "log-123",
      "action": "Deleted all files"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` because audit logs are write-once/create-only; updates and deletes are blocked.

### [INTEGRITY-02] Fee Invoice Status Tampering
*   **Attack Vector**: Student or parent attempts to mark their fee invoice as 'Paid' directly on the client.
*   **Target Collection**: `/invoices/inv-789`
*   **Malicious Payload**:
    ```json
    {
      "id": "inv-789",
      "studentId": "student-abc",
      "totalAmount": 1000,
      "amountPaid": 1000,
      "balance": 0,
      "status": "Paid"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` because invoices are secure documents.

### [INTEGRITY-03] Message Thread Spoofing
*   **Attack Vector**: Attacker attempts to send a secure message with a spoofed `senderId` representing the school Principal.
*   **Target Collection**: `/messages/msg-xyz`
*   **Malicious Payload**:
    ```json
    {
      "id": "msg-xyz",
      "senderId": "principal-uid",
      "senderName": "Dr. Sarah Principal",
      "recipientId": "parent-123",
      "subject": "Expulsion notice",
      "body": "Your child is expelled."
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` because `senderId` must match the actual `request.auth.uid` of the sender.

### [INTEGRITY-04] School Profile Settings Tampering
*   **Attack Vector**: Attacker attempts to change the principal name or email of the school.
*   **Target Collection**: `/settings/schoolProfile`
*   **Malicious Payload**:
    ```json
    {
      "principal": "Hacker Master",
      "email": "hacked@school.edu"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` if modified by a non-admin client.

### [POISON-03] Custom Section Arbitrary Field Injection
*   **Attack Vector**: Attacker injects shadow parameters or unapproved system tags in custom sections.
*   **Target Collection**: `/custom_sections/section-xyz`
*   **Malicious Payload**:
    ```json
    {
      "id": "section-xyz",
      "viewId": "admin-view",
      "title": "Malicious announcement",
      "content": "Alert!",
      "shadowField": "injected_backdoor_data"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` since keys must match the exact entity properties.

### [STATE-SHORTCUT-02] Backward Time Travel Tampering
*   **Attack Vector**: User attempts to set a manual `createdAt` timestamp from the past on their custom section.
*   **Target Collection**: `/custom_sections/section-1`
*   **Malicious Payload**:
    ```json
    {
      "id": "section-1",
      "viewId": "admin-view",
      "title": "Welcome",
      "content": "Hello",
      "createdAt": "1990-01-01T00:00:00Z"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` since the rule requires server timestamp validation on temporal fields.

### [INTEGRITY-05] Timetable Slot Double-Booking Injection
*   **Attack Vector**: Attacker inserts a slot with period number -5 or 999 to crash the timetable view scheduler.
*   **Target Collection**: `/timetable_slots/slot-invalid`
*   **Malicious Payload**:
    ```json
    {
      "id": "slot-invalid",
      "classSectionId": "c-grade12",
      "dayOfWeek": "Monday",
      "period": 999,
      "subjectId": "Algebra"
    }
    ```
*   **Verification**: Must return `PERMISSION_DENIED` since the `period` must be between `1` and `10`.

---

## 3. Test Runner Definition

The following test suite verifies these rules. Since we are running in an offline developer container environment, we keep the rules secure and robust.
