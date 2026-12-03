import { PrismaClient, UserRole, ItemCategory, DonationStatus, RequestStatus, MatchStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const BCRYPT_ROUNDS = 10;

async function main() {
  console.log('🌱 Seeding ReHome database...');

  // pre-hash passwords
  const adminPass    = await bcrypt.hash('admin1234', BCRYPT_ROUNDS);
  const aumPass      = await bcrypt.hash('aum1234',   BCRYPT_ROUNDS);  // บัญชีหลัก
  const donorPass    = await bcrypt.hash('donor1234', BCRYPT_ROUNDS);
  const orgPass      = await bcrypt.hash('org12345',  BCRYPT_ROUNDS);

  console.log('  🔐 Passwords hashed');
  console.log('     Admin   → admin@rehome.th  / admin1234');
  console.log('     ณัฐริกา → nattharika.boon@bumail.net / aum1234');
  console.log('     Donors  → password: donor1234');
  console.log('     Orgs    → password: org12345');

  // ─────────────────────────────────────────────
  // Users (10 donors + 5 org accounts + 1 admin)
  // ─────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where:  { email: 'admin@rehome.th' },
    update: { passwordHash: adminPass },
    create: {
      email: 'admin@rehome.th', name: 'ผู้ดูแลระบบ ReHome',
      phone: '020000000', role: UserRole.ADMIN, passwordHash: adminPass,
    },
  });

  const donors = await Promise.all([
    prisma.user.upsert({ where: { email: 'nattharika.boon@bumail.net' }, update: { passwordHash: aumPass,   name: 'ณัฐริกา บุญส่ง'   }, create: { email: 'nattharika.boon@bumail.net', name: 'ณัฐริกา บุญส่ง',   phone: '0812345678', role: UserRole.DONOR, passwordHash: aumPass   } }),
    prisma.user.upsert({ where: { email: 'somchai@gmail.com'         }, update: { passwordHash: donorPass }, create: { email: 'somchai@gmail.com',         name: 'สมชาย ใจดี',       phone: '0823456789', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'narak@gmail.com'           }, update: { passwordHash: donorPass }, create: { email: 'narak@gmail.com',           name: 'นภา รักษ์ดี',       phone: '0834567890', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'wichai@hotmail.com'        }, update: { passwordHash: donorPass }, create: { email: 'wichai@hotmail.com',        name: 'วิชัย สุขสันต์',     phone: '0845678901', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'malee@outlook.com'         }, update: { passwordHash: donorPass }, create: { email: 'malee@outlook.com',         name: 'มาลี แสงทอง',       phone: '0856789012', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'prayoon@gmail.com'         }, update: { passwordHash: donorPass }, create: { email: 'prayoon@gmail.com',         name: 'ประยูร ฉลาดดี',      phone: '0867890123', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'supansa@gmail.com'         }, update: { passwordHash: donorPass }, create: { email: 'supansa@gmail.com',         name: 'สุภาณ์ษา เพ็ชรงาม', phone: '0878901234', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'krit@yahoo.com'            }, update: { passwordHash: donorPass }, create: { email: 'krit@yahoo.com',            name: 'กฤต มีทอง',         phone: '0889012345', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'charoenwong@gmail.com'     }, update: { passwordHash: donorPass }, create: { email: 'charoenwong@gmail.com',     name: 'เจริญ วงษ์ไทย',     phone: '0890123456', role: UserRole.DONOR, passwordHash: donorPass } }),
    prisma.user.upsert({ where: { email: 'patcharee@gmail.com'       }, update: { passwordHash: donorPass }, create: { email: 'patcharee@gmail.com',       name: 'พัชรี สวยงาม',       phone: '0801234567', role: UserRole.DONOR, passwordHash: donorPass } }),
  ]);

  const orgUsers = await Promise.all([
    prisma.user.upsert({ where: { email: 'org.banlek@gmail.com'      }, update: { passwordHash: orgPass }, create: { email: 'org.banlek@gmail.com',       name: 'มูลนิธิบ้านเล็ก',          phone: '022111111', role: UserRole.ORGANIZATION, passwordHash: orgPass } }),
    prisma.user.upsert({ where: { email: 'org.samaimai@gmail.com'    }, update: { passwordHash: orgPass }, create: { email: 'org.samaimai@gmail.com',     name: 'ศูนย์สมัยใหม่',            phone: '022222222', role: UserRole.ORGANIZATION, passwordHash: orgPass } }),
    prisma.user.upsert({ where: { email: 'org.hopehome@gmail.com'    }, update: { passwordHash: orgPass }, create: { email: 'org.hopehome@gmail.com',     name: 'บ้านความหวัง',              phone: '022333333', role: UserRole.ORGANIZATION, passwordHash: orgPass } }),
    prisma.user.upsert({ where: { email: 'org.chiangmaikids@gmail.com'}, update: { passwordHash: orgPass }, create: { email: 'org.chiangmaikids@gmail.com', name: 'มูลนิธิเด็กเชียงใหม่',  phone: '053444444', role: UserRole.ORGANIZATION, passwordHash: orgPass } }),
    prisma.user.upsert({ where: { email: 'org.korathelp@gmail.com'   }, update: { passwordHash: orgPass }, create: { email: 'org.korathelp@gmail.com',    name: 'กลุ่มช่วยเหลือโคราช',    phone: '044555555', role: UserRole.ORGANIZATION, passwordHash: orgPass } }),
  ]);

  // ─────────────────────────────────────────────
  // Organizations (5)
  // ─────────────────────────────────────────────
  const orgs = await Promise.all([
    prisma.organization.upsert({ where: { id: 1 }, update: {}, create: { userId: orgUsers[0].id, name: 'มูลนิธิบ้านเล็ก',         description: 'ดูแลเด็กและผู้สูงอายุในชุมชนแออัด กรุงเทพ',      address: '12 ถ.พระราม 3',      province: 'กรุงเทพมหานคร', phone: '022111111', verified: true  } }),
    prisma.organization.upsert({ where: { id: 2 }, update: {}, create: { userId: orgUsers[1].id, name: 'ศูนย์ฝึกอาชีพสมัยใหม่',   description: 'ฝึกอาชีพและพัฒนาทักษะให้ผู้ด้อยโอกาส',           address: '45 ถ.ลาดพร้าว',      province: 'กรุงเทพมหานคร', phone: '022222222', verified: true  } }),
    prisma.organization.upsert({ where: { id: 3 }, update: {}, create: { userId: orgUsers[2].id, name: 'บ้านความหวัง',              description: 'ศูนย์พักพิงสำหรับผู้ไร้บ้านในสมุทรปราการ',       address: '7 ถ.สุขุมวิท',       province: 'สมุทรปราการ',    phone: '022333333', verified: false } }),
    prisma.organization.upsert({ where: { id: 4 }, update: {}, create: { userId: orgUsers[3].id, name: 'มูลนิธิเด็กเชียงใหม่',     description: 'ส่งเสริมการศึกษาเด็กในพื้นที่ห่างไกลจังหวัดเชียงใหม่', address: '99 ถ.นิมมานเหมินทร์', province: 'เชียงใหม่',       phone: '053444444', verified: true  } }),
    prisma.organization.upsert({ where: { id: 5 }, update: {}, create: { userId: orgUsers[4].id, name: 'กลุ่มช่วยเหลือโคราช',      description: 'ให้ความช่วยเหลือครอบครัวยากจนในนครราชสีมา',       address: '33 ถ.มิตรภาพ',       province: 'นครราชสีมา',     phone: '044555555', verified: true  } }),
  ]);

  // ─────────────────────────────────────────────
  // Donations (20 items) — skip if already seeded
  // ─────────────────────────────────────────────
  const existingDonationCount = await prisma.donation.count();
  let donations: { id: number }[] = [];
  if (existingDonationCount === 0) {
    const donationData = [
      { userId: donors[0].id, title: 'โต๊ะทำงานไม้สัก',           description: 'โต๊ะทำงานสภาพดี ใช้มา 2 ปี ไม่มีรอยขีดข่วน',          category: ItemCategory.FURNITURE,       quantity: 1,  condition: 'ดีมาก',  province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
      { userId: donors[0].id, title: 'เสื้อผ้าเด็กอายุ 3-5 ปี',    description: 'เสื้อผ้าเด็กสภาพดี ซักสะอาดแล้ว จำนวน 10 ชิ้น',       category: ItemCategory.CLOTHING,        quantity: 10, condition: 'ดี',     province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
      { userId: donors[1].id, title: 'คอมพิวเตอร์โน้ตบุ๊ก',        description: 'โน้ตบุ๊ก Core i5 RAM 8GB SSD 256GB ใช้งานได้ปกติ',    category: ItemCategory.ELECTRONICS,     quantity: 1,  condition: 'ดีมาก',  province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
      { userId: donors[1].id, title: 'หนังสือเรียนมัธยมปลาย',       description: 'หนังสือเรียนม.4-6 ครบทุกวิชา สภาพสมบูรณ์',           category: ItemCategory.BOOKS,           quantity: 15, condition: 'ดี',     province: 'นนทบุรี',         status: DonationStatus.AVAILABLE },
      { userId: donors[2].id, title: 'ตู้เสื้อผ้า 3 บาน',           description: 'ตู้เสื้อผ้าขนาดใหญ่ สีขาว ใช้มา 3 ปี สภาพดี',        category: ItemCategory.FURNITURE,       quantity: 1,  condition: 'พอใช้',  province: 'สมุทรปราการ',    status: DonationStatus.AVAILABLE },
      { userId: donors[2].id, title: 'จักรยานเด็ก',                  description: 'จักรยาน 2 ล้อขนาด 20 นิ้ว สีแดง สภาพดี',             category: ItemCategory.TOYS,            quantity: 1,  condition: 'ดีมาก',  province: 'ปทุมธานี',        status: DonationStatus.PENDING  },
      { userId: donors[3].id, title: 'อุปกรณ์เครื่องเขียนนักเรียน', description: 'ดินสอ ปากกา สมุด ไม้บรรทัด ครบชุด',                  category: ItemCategory.SCHOOL_SUPPLIES, quantity: 20, condition: 'ใหม่',   province: 'เชียงใหม่',       status: DonationStatus.MATCHED  },
      { userId: donors[3].id, title: 'เตาแก๊สพร้อมถัง',              description: 'เตาแก๊ส 2 หัวพร้อมถังแก๊ส สภาพใช้งานได้',            category: ItemCategory.HOUSEHOLD,       quantity: 1,  condition: 'พอใช้',  province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
      { userId: donors[4].id, title: 'ชุดนักเรียน',                  description: 'ชุดนักเรียนหญิง-ชาย ไซส์ต่างๆ รวม 8 ชุด',           category: ItemCategory.CLOTHING,        quantity: 8,  condition: 'ดี',     province: 'นครราชสีมา',     status: DonationStatus.AVAILABLE },
      { userId: donors[4].id, title: 'ทีวี LED 32 นิ้ว',             description: 'ทีวีระบบดิจิตอล ใช้งานได้ปกติ ไม่มีรีโมท',            category: ItemCategory.ELECTRONICS,     quantity: 1,  condition: 'พอใช้',  province: 'นครราชสีมา',     status: DonationStatus.AVAILABLE },
      { userId: donors[5].id, title: 'ยา OTC และวิตามิน',            description: 'ยาสามัญประจำบ้าน วิตามินรวม ยังไม่หมดอายุ',          category: ItemCategory.MEDICAL,         quantity: 30, condition: 'ใหม่',   province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
      { userId: donors[5].id, title: 'ของเล่นเสริมพัฒนาการ',         description: 'ของเล่นไม้สำหรับเด็ก 1-3 ปี ชุดบล็อก ต่อพ่วง',       category: ItemCategory.TOYS,            quantity: 5,  condition: 'ดีมาก',  province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
      { userId: donors[6].id, title: 'พัดลมตั้งพื้น',                description: 'พัดลม 3 ตัว ทำงานปกติ ล้างแล้ว',                     category: ItemCategory.ELECTRONICS,     quantity: 3,  condition: 'พอใช้',  province: 'ชลบุรี',          status: DonationStatus.DELIVERED },
      { userId: donors[6].id, title: 'ชั้นวางหนังสือเหล็ก',          description: 'ชั้นวางหนังสือ 5 ชั้น สีดำ สภาพดี',                   category: ItemCategory.FURNITURE,       quantity: 2,  condition: 'ดี',     province: 'ชลบุรี',          status: DonationStatus.AVAILABLE },
      { userId: donors[7].id, title: 'ข้าวสารและของแห้ง',            description: 'ข้าวสาร 10 กก. น้ำปลา น้ำมัน และของแห้งอื่นๆ',       category: ItemCategory.FOOD,            quantity: 1,  condition: 'ใหม่',   province: 'เชียงใหม่',       status: DonationStatus.MATCHED  },
      { userId: donors[7].id, title: 'กระเป๋านักเรียน',              description: 'กระเป๋าเป้นักเรียนสีน้ำเงิน ขนาดกลาง',               category: ItemCategory.SCHOOL_SUPPLIES, quantity: 6,  condition: 'ดี',     province: 'เชียงใหม่',       status: DonationStatus.AVAILABLE },
      { userId: donors[8].id, title: 'เตียงนอนเดี่ยว',               description: 'เตียงพร้อมที่นอน ขนาด 3.5 ฟุต สภาพดี',               category: ItemCategory.FURNITURE,       quantity: 1,  condition: 'ดี',     province: 'ขอนแก่น',         status: DonationStatus.AVAILABLE },
      { userId: donors[8].id, title: 'หนังสือนิทานภาษาไทย',          description: 'หนังสือนิทานสำหรับเด็ก รวม 25 เล่ม',                  category: ItemCategory.BOOKS,           quantity: 25, condition: 'ดีมาก',  province: 'ขอนแก่น',         status: DonationStatus.AVAILABLE },
      { userId: donors[9].id, title: 'อุปกรณ์กีฬา',                  description: 'ลูกฟุตบอล วอลเลย์บอล เน็ต สภาพดี',                   category: ItemCategory.TOYS,            quantity: 4,  condition: 'พอใช้',  province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
      { userId: donors[9].id, title: 'เครื่องสูบน้ำขนาดเล็ก',        description: 'ปั๊มน้ำไฟฟ้า 350W ใช้งานได้ปกติ',                     category: ItemCategory.HOUSEHOLD,       quantity: 1,  condition: 'พอใช้',  province: 'กรุงเทพมหานคร', status: DonationStatus.AVAILABLE },
    ];
    donations = await Promise.all(donationData.map((d) => prisma.donation.create({ data: d })));
    console.log(`  📦 Created ${donations.length} donations`);
  } else {
    donations = await prisma.donation.findMany({ select: { id: true }, orderBy: { id: 'asc' } });
    console.log(`  📦 Skipped donations (${donations.length} already exist)`);
  }

  // ─────────────────────────────────────────────
  // Requests (15 items) — skip if already seeded
  // ─────────────────────────────────────────────
  const existingRequestCount = await prisma.request.count();
  let requests: { id: number }[] = [];
  if (existingRequestCount === 0) {
    const requestData = [
      { organizationId: orgs[0].id, title: 'ต้องการเสื้อผ้าเด็กเร่งด่วน',           description: 'รับเด็กใหม่เข้ามูลนิธิจำนวน 15 คน ต้องการเสื้อผ้าขนาดเด็กอายุ 5-10 ปี', category: ItemCategory.CLOTHING,        quantityNeeded: 15, province: 'กรุงเทพมหานคร', urgency: 3, status: RequestStatus.OPEN              },
      { organizationId: orgs[0].id, title: 'ต้องการอุปกรณ์เครื่องเขียน',             description: 'สำหรับห้องเรียนมูลนิธิ เปิดเทอมใหม่ต้องการอุปกรณ์ครบชุด',              category: ItemCategory.SCHOOL_SUPPLIES, quantityNeeded: 30, province: 'กรุงเทพมหานคร', urgency: 2, status: RequestStatus.FULFILLED         },
      { organizationId: orgs[0].id, title: 'ต้องการหนังสือเรียนและนิทาน',             description: 'ห้องสมุดมูลนิธิขาดแคลนหนังสือ',                                        category: ItemCategory.BOOKS,           quantityNeeded: 20, province: 'กรุงเทพมหานคร', urgency: 1, status: RequestStatus.OPEN              },
      { organizationId: orgs[1].id, title: 'ต้องการคอมพิวเตอร์สำหรับฝึกอาชีพ',       description: 'ศูนย์ฝึกอาชีพต้องการคอมพิวเตอร์สำหรับสอนทักษะดิจิทัล',               category: ItemCategory.ELECTRONICS,     quantityNeeded: 5,  province: 'กรุงเทพมหานคร', urgency: 2, status: RequestStatus.OPEN              },
      { organizationId: orgs[1].id, title: 'ต้องการเฟอร์นิเจอร์ห้องเรียน',            description: 'โต๊ะ เก้าอี้ ชั้นวางของสำหรับห้องเรียนใหม่',                           category: ItemCategory.FURNITURE,       quantityNeeded: 10, province: 'กรุงเทพมหานคร', urgency: 2, status: RequestStatus.OPEN              },
      { organizationId: orgs[2].id, title: 'ต้องการที่นอนและผ้าห่ม',                  description: 'ศูนย์พักพิงรับผู้ไร้บ้านเพิ่ม ต้องการที่นอนและเครื่องนอนเร่งด่วน',   category: ItemCategory.FURNITURE,       quantityNeeded: 8,  province: 'สมุทรปราการ',  urgency: 3, status: RequestStatus.PARTIALLY_FULFILLED },
      { organizationId: orgs[2].id, title: 'ต้องการอาหารแห้งและของใช้',                description: 'สำรองอาหารสำหรับผู้พักพิง ข้าว น้ำปลา น้ำมัน',                       category: ItemCategory.FOOD,            quantityNeeded: 20, province: 'สมุทรปราการ',  urgency: 3, status: RequestStatus.OPEN              },
      { organizationId: orgs[2].id, title: 'ต้องการยาและเวชภัณฑ์',                    description: 'ยาสามัญประจำบ้านสำหรับผู้พักพิงที่มีปัญหาสุขภาพ',                    category: ItemCategory.MEDICAL,         quantityNeeded: 50, province: 'สมุทรปราการ',  urgency: 2, status: RequestStatus.OPEN              },
      { organizationId: orgs[3].id, title: 'ต้องการอุปกรณ์การเรียนเด็กบนดอย',         description: 'นักเรียนในพื้นที่ห่างไกลขาดแคลนอุปกรณ์การเรียนพื้นฐาน',              category: ItemCategory.SCHOOL_SUPPLIES, quantityNeeded: 50, province: 'เชียงใหม่',    urgency: 3, status: RequestStatus.OPEN              },
      { organizationId: orgs[3].id, title: 'ต้องการเสื้อผ้ากันหนาวเด็ก',              description: 'ฤดูหนาวใกล้มาแล้ว เด็กบนดอยต้องการเสื้อกันหนาวและถุงมือ',           category: ItemCategory.CLOTHING,        quantityNeeded: 25, province: 'เชียงใหม่',    urgency: 3, status: RequestStatus.OPEN              },
      { organizationId: orgs[3].id, title: 'ต้องการหนังสือนิทานภาษาไทย',              description: 'ส่งเสริมการอ่านให้เด็กในชนบท',                                        category: ItemCategory.BOOKS,           quantityNeeded: 30, province: 'เชียงใหม่',    urgency: 1, status: RequestStatus.FULFILLED         },
      { organizationId: orgs[4].id, title: 'ต้องการชุดนักเรียนสำหรับเด็กยากจน',       description: 'ครอบครัวยากจนไม่มีเงินซื้อชุดนักเรียนให้บุตรหลาน',                   category: ItemCategory.CLOTHING,        quantityNeeded: 20, province: 'นครราชสีมา',  urgency: 2, status: RequestStatus.OPEN              },
      { organizationId: orgs[4].id, title: 'ต้องการเฟอร์นิเจอร์บ้านพัก',              description: 'บ้านพักฉุกเฉินต้องการโต๊ะ เก้าอี้ และเตียงสำหรับครอบครัว',          category: ItemCategory.FURNITURE,       quantityNeeded: 5,  province: 'นครราชสีมา',  urgency: 2, status: RequestStatus.OPEN              },
      { organizationId: orgs[4].id, title: 'ต้องการอุปกรณ์ครัวเรือน',                 description: 'ครอบครัวย้ายเข้าบ้านใหม่ ไม่มีอุปกรณ์ครัวเรือนพื้นฐาน',              category: ItemCategory.HOUSEHOLD,       quantityNeeded: 10, province: 'นครราชสีมา',  urgency: 1, status: RequestStatus.OPEN              },
      { organizationId: orgs[1].id, title: 'ต้องการอุปกรณ์กีฬาสำหรับเยาวชน',          description: 'โครงการกีฬาเยาวชนต้องการอุปกรณ์พื้นฐาน',                             category: ItemCategory.TOYS,            quantityNeeded: 8,  province: 'กรุงเทพมหานคร', urgency: 1, status: RequestStatus.OPEN              },
    ];
    requests = await Promise.all(requestData.map((r) => prisma.request.create({ data: r })));
    console.log(`  📋 Created ${requests.length} requests`);
  } else {
    requests = await prisma.request.findMany({ select: { id: true }, orderBy: { id: 'asc' } });
    console.log(`  📋 Skipped requests (${requests.length} already exist)`);
  }

  // ─────────────────────────────────────────────
  // Matches (8 items) — skip if already seeded
  // ─────────────────────────────────────────────
  const existingMatchCount = await prisma.match.count();
  let matches: { id: number }[] = [];
  const needsFullSeed = existingMatchCount === 0 && donations.length >= 20 && requests.length >= 15;
  if (needsFullSeed) {
    const matchData = [
    { donationId: donations[6].id,  requestId: requests[1].id,  organizationId: orgs[0].id, status: MatchStatus.DELIVERED, note: 'ส่งมอบเรียบร้อย ขอบคุณมาก',                   deliveredAt: new Date('2026-10-15') },
    { donationId: donations[14].id, requestId: requests[6].id,  organizationId: orgs[2].id, status: MatchStatus.APPROVED,  note: 'นัดรับของวันศุกร์นี้' },
    { donationId: donations[2].id,  requestId: requests[3].id,  organizationId: orgs[1].id, status: MatchStatus.PENDING,   note: 'รอการอนุมัติจากผู้บริจาค' },
    { donationId: donations[3].id,  requestId: requests[2].id,  organizationId: orgs[0].id, status: MatchStatus.APPROVED,  note: 'ตกลงจัดส่งสัปดาห์หน้า' },
    { donationId: donations[12].id, requestId: requests[4].id,  organizationId: orgs[1].id, status: MatchStatus.DELIVERED, note: 'ได้รับสิ่งของครบถ้วน',                          deliveredAt: new Date('2026-09-20') },
    { donationId: donations[8].id,  requestId: requests[11].id, organizationId: orgs[4].id, status: MatchStatus.PENDING,   note: 'ส่งคำขอแล้ว รอผู้บริจาคตอบรับ' },
    { donationId: donations[17].id, requestId: requests[10].id, organizationId: orgs[3].id, status: MatchStatus.DELIVERED, note: 'เด็กๆ ได้รับหนังสือแล้ว ดีมาก',                 deliveredAt: new Date('2026-11-01') },
    { donationId: donations[18].id, requestId: requests[14].id, organizationId: orgs[1].id, status: MatchStatus.APPROVED,  note: 'นัดส่งของวันอาทิตย์' },
  ];
    matches = await Promise.all(matchData.map((m) => prisma.match.create({ data: m })));
    console.log(`  🤝 Created ${matches.length} matches`);
  } else {
    matches = await prisma.match.findMany({ select: { id: true }, orderBy: { id: 'asc' } });
    console.log(`  🤝 Skipped matches (${matches.length} already exist)`);
  }

  // ─────────────────────────────────────────────
  // Messages (10 items) — only when seeding fresh
  // ─────────────────────────────────────────────
  const existingMessageCount = await prisma.message.count();
  if (needsFullSeed && existingMessageCount === 0) {
  await Promise.all([
    prisma.message.create({ data: { matchId: matches[1].id, senderId: orgUsers[2].id, receiverId: donors[7].id,  content: 'สวัสดีครับ ทางศูนย์พักพิงสนใจรับของที่ท่านบริจาคมาก ขอนัดรับได้ไหมครับ?' } }),
    prisma.message.create({ data: { matchId: matches[1].id, senderId: donors[7].id,  receiverId: orgUsers[2].id, content: 'ได้เลยครับ วันศุกร์นี้สะดวกไหม ผมอยู่แถวเชียงใหม่ครับ' } }),
    prisma.message.create({ data: { matchId: matches[2].id, senderId: orgUsers[1].id, receiverId: donors[1].id,  content: 'ขอบคุณมากครับที่บริจาคโน้ตบุ๊ก ทางเรานำไปใช้สอนทักษะดิจิทัลให้ผู้ด้อยโอกาสครับ' } }),
    prisma.message.create({ data: { matchId: matches[2].id, senderId: donors[1].id,  receiverId: orgUsers[1].id, content: 'ยินดีมากเลยค่ะ หวังว่าจะเป็นประโยชน์นะคะ' } }),
    prisma.message.create({ data: { matchId: matches[3].id, senderId: orgUsers[0].id, receiverId: donors[1].id,  content: 'ขอรับหนังสือได้ไหมคะ ทางมูลนิธิมีเด็กที่ต้องการมากเลยค่ะ' } }),
    prisma.message.create({ data: { matchId: matches[5].id, senderId: orgUsers[4].id, receiverId: donors[4].id,  content: 'สวัสดีครับ ทางกลุ่มโคราชอยากขอรับชุดนักเรียนครับ มีเด็กรอรับอยู่หลายคนครับ' } }),
    prisma.message.create({ data: { matchId: matches[5].id, senderId: donors[4].id,  receiverId: orgUsers[4].id, content: 'ได้เลยครับ ผมอยู่โคราชเหมือนกัน สะดวกรับเลยครับ' } }),
    prisma.message.create({ data: { matchId: matches[7].id, senderId: orgUsers[1].id, receiverId: donors[9].id,  content: 'ขอบคุณสำหรับอุปกรณ์กีฬาครับ เด็กๆ จะได้ใช้ในโครงการพัฒนาเยาวชนครับ' } }),
    prisma.message.create({ data: { matchId: matches[0].id, senderId: orgUsers[0].id, receiverId: donors[3].id,  content: 'ได้รับอุปกรณ์เครื่องเขียนครบถ้วนแล้วค่ะ เด็กๆ ดีใจมากเลยค่ะ ขอบคุณมากนะคะ' } }),
    prisma.message.create({ data: { matchId: matches[6].id, senderId: orgUsers[3].id, receiverId: donors[7].id,  content: 'เด็กๆ บนดอยได้รับหนังสือแล้วครับ ตื่นเต้นมากเลยครับ ขอบพระคุณมากครับ' } }),
  ]);
    console.log('  💬 Created 10 messages');
  } else {
    console.log(`  💬 Skipped messages (${existingMessageCount} already exist)`);
  }

  console.log('\n✅ Seed complete!');
  console.log(`   Admin:    admin@rehome.th / admin1234`);
  console.log(`   ณัฐริกา: nattharika.boon@bumail.net / aum1234`);
  console.log(`   Org:      org.banlek@gmail.com / org12345`);
  console.log(`\n   Users: ${1 + donors.length + orgUsers.length}`);
  console.log(`   Organizations: ${orgs.length}`);
  console.log(`   Donations: ${donations.length}`);
  console.log(`   Requests: ${requests.length}`);
  console.log(`   Matches: ${matches.length}`);
  void admin;
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
