# ER Diagram

```mermaid
erDiagram
  Company ||--o{ User : has
  Company ||--o{ RefreshToken : has
  Company ||--o{ Lead : owns
  Company ||--o{ Client : owns
  Company ||--o{ CommunicationNote : owns
  Company ||--o{ Quotation : owns
  Company ||--o{ Project : owns
  Company ||--o{ Task : owns
  Company ||--o{ Invoice : owns
  Company ||--o{ Payment : owns
  Company ||--o{ Labour : owns
  Company ||--o{ LabourAttendance : owns
  Company ||--o{ FileAsset : owns
  Company ||--o{ Notification : owns
  Company ||--o{ AuditLog : owns
  Company ||--o{ CompanySetting : owns

  Client ||--o{ Quotation : receives
  Client ||--o{ Project : starts
  Client ||--o{ CommunicationNote : has
  Lead ||--o{ CommunicationNote : has
  Quotation ||--o{ QuotationItem : contains
  Project ||--o{ Task : includes
  Project ||--o{ Invoice : bills
  Invoice ||--o{ Payment : receives
  Labour ||--o{ LabourAttendance : records
```
