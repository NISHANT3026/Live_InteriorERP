import { PrismaClient, InvoiceStatus, LabourStatus, LeadStatus, NotificationType, PaymentMode, PaymentStatus, ProjectStatus, QuotationStatus, TaskPriority, TaskStatus, UserApprovalStatus, UserRole } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@12345", 12);

  const companyId = "demo-company";

  await prisma.auditLog.deleteMany({ where: { companyId } });
  await prisma.notification.deleteMany({ where: { companyId } });
  await prisma.fileAsset.deleteMany({ where: { companyId } });
  await prisma.labourAttendance.deleteMany({ where: { companyId } });
  await prisma.labour.deleteMany({ where: { companyId } });
  await prisma.payment.deleteMany({ where: { companyId } });
  await prisma.invoiceItem.deleteMany({ where: { companyId } });
  await prisma.invoice.deleteMany({ where: { companyId } });
  await prisma.task.deleteMany({ where: { companyId } });
  await prisma.project.deleteMany({ where: { companyId } });
  await prisma.quotationItem.deleteMany({ where: { quotation: { companyId } } });
  await prisma.quotation.deleteMany({ where: { companyId } });
  await prisma.communicationNote.deleteMany({ where: { companyId } });
  await prisma.client.deleteMany({ where: { companyId } });
  await prisma.lead.deleteMany({ where: { companyId } });
  await prisma.passwordResetToken.deleteMany({ where: { companyId } });
  await prisma.refreshToken.deleteMany({ where: { companyId } });
  await prisma.user.deleteMany({ where: { companyId } });
  await prisma.companySetting.deleteMany({ where: { companyId } });
  await prisma.company.deleteMany({ where: { id: companyId } });

  const company = await prisma.company.create({
    data: { id: companyId, name: "InteriorERP Demo Studio" }
  });

  await prisma.user.createMany({
    data: [
    {
      companyId: company.id,
      fullName: "Demo Admin",
      businessEmail: "admin@interiorerp.com",
      mobileNumber: "+91 90000 00000",
      passwordHash,
      role: UserRole.ADMIN,
      department: "Administration",
      isApproved: true,
      approvalStatus: UserApprovalStatus.APPROVED,
      createdByAdmin: true,
      approvedAt: new Date()
    },
    {
      companyId: company.id,
      fullName: "Demo Staff",
      businessEmail: "staff@interiorerp.com",
      passwordHash,
      role: UserRole.STAFF,
      department: "Sales",
      isApproved: true,
      approvalStatus: UserApprovalStatus.APPROVED,
      createdByAdmin: true,
      approvedAt: new Date()
    },
    {
      companyId: company.id,
      fullName: "Demo Accountant",
      businessEmail: "accountant@interiorerp.com",
      passwordHash,
      role: UserRole.ACCOUNTANT,
      department: "Accounts",
      isApproved: true,
      approvalStatus: UserApprovalStatus.APPROVED,
      createdByAdmin: true,
      approvedAt: new Date()
    },
    {
      companyId: company.id,
      fullName: "Demo Supervisor",
      businessEmail: "supervisor@interiorerp.com",
      passwordHash,
      role: UserRole.SITE_SUPERVISOR,
      department: "Site",
      isApproved: true,
      approvalStatus: UserApprovalStatus.APPROVED,
      createdByAdmin: true,
      approvedAt: new Date()
    },
    {
      companyId: company.id,
      fullName: "Demo Labour Manager",
      businessEmail: "labourmanager@interiorerp.com",
      passwordHash,
      role: UserRole.LABOUR_MANAGER,
      department: "Labour",
      isApproved: true,
      approvalStatus: UserApprovalStatus.APPROVED,
      createdByAdmin: true,
      approvedAt: new Date()
    }
    ]
  });

  await prisma.lead.createMany({
    data: [
      {
        companyId: company.id,
        leadName: "Harrison Villa",
        email: "sarah@example.com",
        phone: "+91 98765 43210",
        projectName: "Harrison Villa Renovation",
        projectScope: "Residential renovation",
        estimatedValue: 750000,
        source: "Website",
        status: LeadStatus.NEW
      },
      {
        companyId: company.id,
        leadName: "Nexus Hub",
        email: "ops@nexushub.example",
        phone: "+91 98765 43211",
        projectName: "Nexus Office Fit-out",
        projectScope: "Commercial interiors",
        estimatedValue: 1250000,
        source: "Referral",
        status: LeadStatus.CONTACTED
      }
    ],
    skipDuplicates: true
  });

  const clientA = await prisma.client.create({
    data: {
      companyId: company.id,
      fullName: "Sarah Jenkins",
      email: "sarah.jenkins@example.com",
      phone: "+91 98765 11111",
      companyName: "Private Homeowner",
      address: "Bandra West, Mumbai"
    }
  });

  const clientB = await prisma.client.create({
    data: {
      companyId: company.id,
      fullName: "David Chen",
      email: "david.chen@example.com",
      phone: "+91 98765 22222",
      companyName: "Nexus Hub Pvt Ltd",
      address: "Indiranagar, Bengaluru"
    }
  });

  const projectA = await prisma.project.create({
    data: {
      companyId: company.id,
      clientId: clientA.id,
      name: "Harrison Villa Renovation",
      status: ProjectStatus.IN_PROGRESS,
      siteStatus: "Carpentry and electrical rough-in active",
      progressPercentage: 42,
      assignedSupervisor: "Demo Supervisor",
      startDate: new Date("2026-06-01"),
      endDate: new Date("2026-09-15"),
      deadline: new Date("2026-09-15"),
      budget: 850000
    }
  });

  await prisma.project.create({
    data: {
      companyId: company.id,
      clientId: clientB.id,
      name: "Nexus Office Fit-out",
      status: ProjectStatus.PLANNING,
      siteStatus: "Design freeze pending",
      progressPercentage: 10,
      assignedSupervisor: "Demo Supervisor",
      startDate: new Date("2026-07-01"),
      deadline: new Date("2026-10-30"),
      budget: 1250000
    }
  });

  await prisma.quotation.create({
    data: {
      companyId: company.id,
      clientId: clientA.id,
      quotationNumber: "QTN-DEMO-001",
      projectScope: "Villa modular kitchen and living room woodwork",
      status: QuotationStatus.APPROVED,
      subTotal: 500000,
      taxPercent: 18,
      taxAmount: 90000,
      discountAmount: 25000,
      grandTotal: 565000,
      items: {
        create: [
          { description: "Modular kitchen cabinetry", quantity: 1, rate: 300000, amount: 300000 },
          { description: "Living room wall paneling", quantity: 1, rate: 200000, amount: 200000 }
        ]
      }
    }
  });

  await prisma.task.createMany({
    data: [
      {
        companyId: company.id,
        projectId: projectA.id,
        title: "Approve veneer samples",
        description: "Client approval needed before production.",
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        assignedTo: "Demo Supervisor",
        dueDate: new Date("2026-06-20")
      },
      {
        companyId: company.id,
        projectId: projectA.id,
        title: "Electrical point marking",
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        assignedTo: "Site team",
        dueDate: new Date("2026-06-22")
      }
    ]
  });

  const invoice = await prisma.invoice.create({
    data: {
      companyId: company.id,
      projectId: projectA.id,
      invoiceNumber: "INV-DEMO-001",
      amount: 250000,
      paidAmount: 100000,
      pendingAmount: 150000,
      status: InvoiceStatus.PARTIALLY_PAID,
      dueDate: new Date("2026-07-15")
    }
  });

  await prisma.payment.create({
    data: {
      companyId: company.id,
      invoiceId: invoice.id,
      amount: 100000,
      paymentMode: PaymentMode.BANK_TRANSFER,
      paymentDate: new Date("2026-06-10"),
      transactionRef: "DEMO-NEFT-001",
      paymentStatus: PaymentStatus.PAID,
      status: PaymentStatus.PAID,
      paymentMethod: "BANK_TRANSFER"
    }
  });

  await prisma.labour.createMany({
    data: [
      {
        companyId: company.id,
        projectId: projectA.id,
        fullName: "Ramesh Kumar",
        skillType: "Carpenter",
        dailyWage: 1200,
        status: LabourStatus.ACTIVE,
        mobile: "+91 98888 10001"
      },
      {
        companyId: company.id,
        projectId: projectA.id,
        fullName: "Imran Shaikh",
        skillType: "Painter",
        dailyWage: 950,
        status: LabourStatus.ACTIVE,
        mobile: "+91 98888 10002"
      }
    ]
  });

  await prisma.notification.createMany({
    data: [
      {
        companyId: company.id,
        title: "Welcome to InteriorERP",
        message: "Your demo workspace is ready.",
        type: NotificationType.SUCCESS
      },
      {
        companyId: company.id,
        title: "Invoice follow-up",
        message: "Harrison Villa has a pending invoice balance.",
        type: NotificationType.ALERT
      }
    ]
  });

  await prisma.companySetting.createMany({
    data: [
      { companyId: company.id, key: "currency", value: "INR" },
      { companyId: company.id, key: "gstPercent", value: "18" }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
