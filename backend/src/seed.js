require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean up
  await prisma.auditLog.deleteMany();
  await prisma.message.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.timeLog.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.document.deleteMany();
  await prisma.deadline.deleteMany();
  await prisma.task.deleteMany();
  await prisma.clientService.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();
  await prisma.cAFirm.deleteMany();

  const hashedPassword = await bcrypt.hash('Demo@123456', 12);

  // Create 3 CA firms
  const firm1 = await prisma.cAFirm.create({
    data: {
      name: 'Sharma & Associates CA Firm',
      email: 'admin@firm1.com',
      phone: '+91-9876543210',
      address: 'B-45, Connaught Place, New Delhi - 110001',
      gstin: '07AAACS1234A1Z5'
    }
  });

  const firm2 = await prisma.cAFirm.create({
    data: {
      name: 'Patel Tax Consultants',
      email: 'admin@firm2.com',
      phone: '+91-9876543220',
      address: '301, Business Hub, Ahmedabad - 380015',
      gstin: '24AABCP5678B2Z1'
    }
  });

  const firm3 = await prisma.cAFirm.create({
    data: {
      name: 'Mehta & Co. Chartered Accountants',
      email: 'admin@firm3.com',
      phone: '+91-9876543230',
      address: 'Nariman Point, Mumbai - 400021',
      gstin: '27AADCM9012C3Z6'
    }
  });

  // Create admin users
  const admin1 = await prisma.user.create({
    data: {
      email: 'admin@firm1.com',
      password: hashedPassword,
      name: 'Rajesh Sharma',
      role: 'ADMIN_CA',
      phone: '+91-9876543210',
      firmId: firm1.id
    }
  });

  const staff1 = await prisma.user.create({
    data: {
      email: 'staff@firm1.com',
      password: hashedPassword,
      name: 'Priya Gupta',
      role: 'STAFF',
      phone: '+91-9876543211',
      firmId: firm1.id
    }
  });

  const staff2 = await prisma.user.create({
    data: {
      email: 'staff2@firm1.com',
      password: hashedPassword,
      name: 'Amit Kumar',
      role: 'STAFF',
      phone: '+91-9876543212',
      firmId: firm1.id
    }
  });

  // Create 15 clients for firm1
  const clients = await Promise.all([
    prisma.client.create({ data: { name: 'Ravi Technologies Pvt Ltd', email: 'ravi@ravitech.com', phone: '+91-9811234567', pan: 'AAACR1234A', gstin: '07AAACR1234A1Z5', address: 'Sector 62, Noida', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 5000 }, { serviceType: 'ITR', rate: 10000 }, { serviceType: 'TDS', rate: 3000 }] } } }),
    prisma.client.create({ data: { name: 'Sunita Retail Stores', email: 'sunita@retail.com', phone: '+91-9822345678', pan: 'AABCS5678B', gstin: '07AABCS5678B1Z2', address: 'Lajpat Nagar, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 3000 }, { serviceType: 'ITR', rate: 8000 }] } } }),
    prisma.client.create({ data: { name: 'Mohan Enterprises', email: 'mohan@enterprise.com', phone: '+91-9833456789', pan: 'AACCM9012C', gstin: '07AACCM9012C1Z3', address: 'Karol Bagh, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 4000 }, { serviceType: 'TDS', rate: 2500 }, { serviceType: 'AUDIT', rate: 25000 }] } } }),
    prisma.client.create({ data: { name: 'Anita Consulting Services', email: 'anita@consulting.com', phone: '+91-9844567890', pan: 'AADCA3456D', address: 'Vasant Vihar, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'ITR', rate: 12000 }, { serviceType: 'COMPLIANCE', rate: 6000 }] } } }),
    prisma.client.create({ data: { name: 'Kumar Foods & Beverages', email: 'kumar@foods.com', phone: '+91-9855678901', pan: 'AAECK7890E', gstin: '07AAECK7890E1Z4', address: 'Pitampura, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 6000 }, { serviceType: 'ITR', rate: 15000 }, { serviceType: 'AUDIT', rate: 30000 }] } } }),
    prisma.client.create({ data: { name: 'Verma Construction Ltd', email: 'verma@construction.com', phone: '+91-9866789012', pan: 'AACFV2345F', gstin: '07AACFV2345F1Z5', address: 'Dwarka, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 7000 }, { serviceType: 'TDS', rate: 4000 }, { serviceType: 'ROC', rate: 20000 }] } } }),
    prisma.client.create({ data: { name: 'Singh IT Solutions', email: 'singh@itsolutions.com', phone: '+91-9877890123', pan: 'AACGS5678G', gstin: '07AACGS5678G1Z6', address: 'Cyber City, Gurgaon', firmId: firm1.id,
      services: { create: [{ serviceType: 'ITR', rate: 20000 }, { serviceType: 'COMPLIANCE', rate: 8000 }, { serviceType: 'ROC', rate: 15000 }] } } }),
    prisma.client.create({ data: { name: 'Patel Pharmaceuticals', email: 'patel@pharma.com', phone: '+91-9888901234', pan: 'AAFCP9012H', gstin: '07AAFCP9012H1Z7', address: 'Janakpuri, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 8000 }, { serviceType: 'AUDIT', rate: 40000 }, { serviceType: 'TDS', rate: 5000 }] } } }),
    prisma.client.create({ data: { name: 'Gupta Exports International', email: 'gupta@exports.com', phone: '+91-9899012345', pan: 'AACHG3456I', gstin: '07AACHG3456I1Z8', address: 'Okhla Industrial Area, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 10000 }, { serviceType: 'ITR', rate: 25000 }, { serviceType: 'COMPLIANCE', rate: 12000 }] } } }),
    prisma.client.create({ data: { name: 'Sharma Real Estate', email: 'sharma@realestate.com', phone: '+91-9810123456', pan: 'AABCS7890J', address: 'Greater Noida', firmId: firm1.id,
      services: { create: [{ serviceType: 'ITR', rate: 18000 }, { serviceType: 'TDS', rate: 3500 }] } } }),
    prisma.client.create({ data: { name: 'Arora & Sons Trading', email: 'arora@trading.com', phone: '+91-9821234567', pan: 'AADCA1234K', gstin: '07AADCA1234K1Z9', address: 'Chandni Chowk, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 4500 }, { serviceType: 'ITR', rate: 9000 }] } } }),
    prisma.client.create({ data: { name: 'Malhotra Event Management', email: 'malhotra@events.com', phone: '+91-9832345678', pan: 'AAFCM5678L', address: 'South Extension, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'ITR', rate: 11000 }, { serviceType: 'GST_FILING', rate: 3500 }] } } }),
    prisma.client.create({ data: { name: 'Jain Textiles Pvt Ltd', email: 'jain@textiles.com', phone: '+91-9843456789', pan: 'AACHJ9012M', gstin: '07AACHJ9012M2Z1', address: 'Nehru Place, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 5500 }, { serviceType: 'AUDIT', rate: 35000 }, { serviceType: 'ROC', rate: 18000 }] } } }),
    prisma.client.create({ data: { name: 'Kapoor Hospitality Group', email: 'kapoor@hospitality.com', phone: '+91-9854567890', pan: 'AABCK4567N', gstin: '07AABCK4567N2Z2', address: 'Connaught Place, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'GST_FILING', rate: 9000 }, { serviceType: 'ITR', rate: 22000 }, { serviceType: 'AUDIT', rate: 45000 }] } } }),
    prisma.client.create({ data: { name: 'Batra Healthcare Services', email: 'batra@healthcare.com', phone: '+91-9865678901', pan: 'AACDB8901O', address: 'Rohini, Delhi', firmId: firm1.id,
      services: { create: [{ serviceType: 'ITR', rate: 14000 }, { serviceType: 'COMPLIANCE', rate: 7000 }] } } })
  ]);

  // Create client user accounts for demo
  const clientUser = await prisma.user.create({
    data: {
      email: 'client@firm1.com',
      password: hashedPassword,
      name: 'Ravi Technologies (Client)',
      role: 'CLIENT',
      phone: '+91-9811234567',
      clientProfile: { connect: { id: clients[0].id } }
    }
  });

  await prisma.client.update({
    where: { id: clients[0].id },
    data: { userId: clientUser.id }
  });

  // Create tasks
  const taskStatuses = ['DOCUMENTS_PENDING', 'IN_PROGRESS', 'UNDER_REVIEW', 'FILED', 'DONE'];
  const serviceTypes = ['GST_FILING', 'ITR', 'TDS', 'AUDIT', 'ROC', 'COMPLIANCE'];
  const taskTemplates = [
    'GST Return Filing - March 2024', 'ITR Filing FY 2023-24', 'TDS Return Q4 2024',
    'Statutory Audit FY 2023-24', 'ROC Annual Filing', 'GST Annual Return',
    'Advance Tax Payment', 'Form 3CA-3CD Filing', 'GSTR-9 Annual Return',
    'Income Tax Assessment', 'Transfer Pricing Documentation', 'GST Audit',
    'TDS Return Q3', 'Professional Tax Filing', 'ESIC & PF Compliance'
  ];

  const tasks = [];
  for (let i = 0; i < 30; i++) {
    const client = clients[i % clients.length];
    const status = taskStatuses[i % taskStatuses.length];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (i % 30) - 10);

    const task = await prisma.task.create({
      data: {
        title: taskTemplates[i % taskTemplates.length] + ` - ${client.name.split(' ')[0]}`,
        description: `Complete ${taskTemplates[i % taskTemplates.length]} for ${client.name}`,
        status,
        serviceType: serviceTypes[i % serviceTypes.length],
        clientId: client.id,
        assigneeId: i % 3 === 0 ? admin1.id : (i % 3 === 1 ? staff1.id : staff2.id),
        dueDate,
        priority: i % 3 === 0 ? 'HIGH' : (i % 3 === 1 ? 'MEDIUM' : 'LOW'),
        tags: [serviceTypes[i % serviceTypes.length].toLowerCase()]
      }
    });
    tasks.push(task);
  }

  // Create deadlines
  const deadlineTitles = [
    'GSTR-1 Monthly Filing', 'GSTR-3B Monthly Filing', 'TDS Payment Due',
    'Advance Tax Payment', 'ROC Annual Return', 'Income Tax Return Due',
    'GST Annual Return', 'Statutory Audit Completion', 'TDS Return Filing',
    'Professional Tax Due'
  ];

  for (let i = 0; i < 20; i++) {
    const client = clients[i % clients.length];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (i % 45) - 5);
    const status = i < 3 ? 'OVERDUE' : (i < 7 ? 'COMPLETED' : 'UPCOMING');

    await prisma.deadline.create({
      data: {
        title: deadlineTitles[i % deadlineTitles.length],
        description: `${deadlineTitles[i % deadlineTitles.length]} for ${client.name}`,
        dueDate,
        serviceType: serviceTypes[i % serviceTypes.length],
        status,
        clientId: client.id,
        completedAt: status === 'COMPLETED' ? new Date() : null
      }
    });
  }

  // Create time logs
  const descriptions = [
    'GST return preparation', 'Document review and verification', 'Client consultation call',
    'ITR calculation and filing', 'TDS compliance check', 'Audit documentation',
    'Balance sheet preparation', 'Tax planning advisory', 'Notice reply drafting',
    'ROC filing preparation', 'Financial statement review', 'GST audit preparation'
  ];

  const timeLogs = [];
  for (let i = 0; i < 50; i++) {
    const client = clients[i % clients.length];
    const user = i % 3 === 0 ? admin1 : (i % 3 === 1 ? staff1 : staff2);
    const date = new Date();
    date.setDate(date.getDate() - (i % 30));
    const hours = [0.5, 1, 1.5, 2, 2.5, 3][i % 6];
    const rate = 1500;

    const log = await prisma.timeLog.create({
      data: {
        description: descriptions[i % descriptions.length],
        hours,
        date,
        billable: i % 5 !== 0,
        rate,
        amount: hours * rate,
        clientId: client.id,
        userId: user.id,
        serviceType: serviceTypes[i % serviceTypes.length]
      }
    });
    timeLogs.push(log);
  }

  // Create invoices
  const invoiceData = [
    { clientIdx: 0, status: 'PAID', total: 18000, subtotal: 15254, tax: 2746 },
    { clientIdx: 1, status: 'PAID', total: 11000, subtotal: 9322, tax: 1678 },
    { clientIdx: 2, status: 'SENT', total: 31500, subtotal: 26695, tax: 4805 },
    { clientIdx: 3, status: 'PAID', total: 18000, subtotal: 15254, tax: 2746 },
    { clientIdx: 4, status: 'OVERDUE', total: 51000, subtotal: 43220, tax: 7780 },
    { clientIdx: 5, status: 'SENT', total: 31000, subtotal: 26271, tax: 4729 },
    { clientIdx: 6, status: 'PAID', total: 43000, subtotal: 36441, tax: 6559 },
    { clientIdx: 7, status: 'DRAFT', total: 53000, subtotal: 44915, tax: 8085 }
  ];

  for (let i = 0; i < invoiceData.length; i++) {
    const inv = invoiceData[i];
    const client = clients[inv.clientIdx];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30 - i * 5);
    const paidAt = inv.status === 'PAID' ? new Date() : null;

    await prisma.invoice.create({
      data: {
        invoiceNo: `INV-${String(i + 1).padStart(4, '0')}`,
        clientId: client.id,
        status: inv.status,
        dueDate,
        subtotal: inv.subtotal,
        tax: inv.tax,
        total: inv.total,
        paidAt,
        paidAmount: inv.status === 'PAID' ? inv.total : null,
        items: {
          create: [
            { description: 'GST Filing Services', quantity: 1, rate: inv.subtotal * 0.4, amount: inv.subtotal * 0.4, serviceType: 'GST_FILING' },
            { description: 'Income Tax Services', quantity: 1, rate: inv.subtotal * 0.35, amount: inv.subtotal * 0.35, serviceType: 'ITR' },
            { description: 'Compliance & Advisory', quantity: 1, rate: inv.subtotal * 0.25, amount: inv.subtotal * 0.25, serviceType: 'COMPLIANCE' }
          ]
        }
      }
    });
  }

  // Create sample messages
  const messageContents = [
    'Please share the bank statements for Q4 2023-24',
    'Your GST return has been filed successfully. Reference No: ARN-AA123456789012',
    'We need the purchase invoices for verification. Please upload them to the portal.',
    'Advance tax due on 15th March. Amount: ₹45,000. Please make the payment.',
    'Your ITR has been filed. Acknowledgement number: 123456789012345',
    'Please review and sign the audit report attached',
    'Reminder: TDS return due date is approaching. Please share employee details.'
  ];

  for (let i = 0; i < 10; i++) {
    const client = clients[i % 5];
    const sender = i % 2 === 0 ? admin1 : staff1;
    await prisma.message.create({
      data: {
        content: messageContents[i % messageContents.length],
        clientId: client.id,
        senderId: sender.id
      }
    });
  }

  // Admin users for other firms
  await prisma.user.create({
    data: { email: 'admin@firm2.com', password: hashedPassword, name: 'Vikram Patel', role: 'ADMIN_CA', phone: '+91-9876543220', firmId: firm2.id }
  });
  await prisma.user.create({
    data: { email: 'admin@firm3.com', password: hashedPassword, name: 'Deepa Mehta', role: 'ADMIN_CA', phone: '+91-9876543230', firmId: firm3.id }
  });

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('  Admin CA:  admin@firm1.com  / Demo@123456');
  console.log('  Staff:     staff@firm1.com  / Demo@123456');
  console.log('  Client:    client@firm1.com / Demo@123456');
}

main()
  .catch(e => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
