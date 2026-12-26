import { PrismaClient, Role, UserStatus, DegreeLevel, VisaStatScope, VerificationStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting EduAbroad BD database seed...');

  // 1. Seed Initial Admin User
  const adminName = process.env.SUPER_ADMIN_NAME || 'Super Admin 1';
  const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@gmail.com';
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || 'Admin@123456';
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

  let admin = await prisma.user.findUnique({
    where: { email: adminEmail },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      status: true,
      isEmailVerified: true,
      createdAt: true,
    },
  });

  if (admin) {
    console.log(`ℹ️ Super Admin already created (${admin.email})`);
  } else {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        fullName: adminName,
        phone: '+8801700000000',
        role: Role.ADMIN,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        status: true,
        isEmailVerified: true,
        createdAt: true,
      },
    });
    console.log('✅ Super Admin created:');
    console.log(JSON.stringify(admin, null, 2));
  }

  // 2. Seed Sample Countries
  const countriesData = [
    {
      name: 'United Kingdom',
      code: 'GB',
      region: 'Europe',
      currency: 'GBP',
      avgTuitionMinUsd: 15000,
      avgTuitionMaxUsd: 32000,
      avgLivingCostMonthUsd: 1300,
      postStudyWorkYears: 2.0,
      partTimeWorkHoursWeek: 20,
      prPathwayAvailable: true,
      description: 'Top destination for Bangladeshi students with 1-year Master programs and Graduate Route PSW.',
    },
    {
      name: 'Canada',
      code: 'CA',
      region: 'North America',
      currency: 'CAD',
      avgTuitionMinUsd: 14000,
      avgTuitionMaxUsd: 30000,
      avgLivingCostMonthUsd: 1200,
      postStudyWorkYears: 3.0,
      partTimeWorkHoursWeek: 24,
      prPathwayAvailable: true,
      description: 'High quality of life, co-op programs, and clear PR pathways.',
    },
    {
      name: 'Australia',
      code: 'AU',
      region: 'Oceania',
      currency: 'AUD',
      avgTuitionMinUsd: 16000,
      avgTuitionMaxUsd: 34000,
      avgLivingCostMonthUsd: 1400,
      postStudyWorkYears: 2.0,
      partTimeWorkHoursWeek: 24,
      prPathwayAvailable: true,
      description: 'World-class universities with strong post-study work opportunities.',
    },
    {
      name: 'Germany',
      code: 'DE',
      region: 'Europe',
      currency: 'EUR',
      avgTuitionMinUsd: 500,
      avgTuitionMaxUsd: 4000,
      avgLivingCostMonthUsd: 1000,
      postStudyWorkYears: 1.5,
      partTimeWorkHoursWeek: 20,
      prPathwayAvailable: true,
      description: 'Tuition-free or low-tuition public universities ideal for STEM and engineering.',
    },
    {
      name: 'United States',
      code: 'US',
      region: 'North America',
      currency: 'USD',
      avgTuitionMinUsd: 18000,
      avgTuitionMaxUsd: 45000,
      avgLivingCostMonthUsd: 1400,
      postStudyWorkYears: 3.0,
      partTimeWorkHoursWeek: 20,
      prPathwayAvailable: true,
      description: 'Home to top research universities with generous STEM OPT and assistantships.',
    },
  ];

  const countries: Record<string, string> = {};
  for (const c of countriesData) {
    const created = await prisma.country.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
    countries[c.code] = created.id;
  }
  console.log(`✅ Countries seeded: ${Object.keys(countries).length}`);

  // 3. Seed Official Country Visa Statistics
  const visaStatsSeed = [
    {
      countryCode: 'GB',
      reportingPeriod: '2024-Annual',
      year: 2024,
      totalApplications: 12000,
      approvedCount: 10440,
      refusedCount: 1560,
      pendingCount: 0,
      approvalRate: 87.0,
      sourceName: 'UK Home Office Immigration Statistics (BD Student Route)',
    },
    {
      countryCode: 'CA',
      reportingPeriod: '2024-Annual',
      year: 2024,
      totalApplications: 9500,
      approvedCount: 6175,
      refusedCount: 3325,
      pendingCount: 0,
      approvalRate: 65.0,
      sourceName: 'IRCC Open Data (Bangladesh Study Permits)',
    },
    {
      countryCode: 'DE',
      reportingPeriod: '2024-Annual',
      year: 2024,
      totalApplications: 6000,
      approvedCount: 4920,
      refusedCount: 1080,
      pendingCount: 0,
      approvalRate: 82.0,
      sourceName: 'German Federal Foreign Office Visa Statistics',
    },
  ];

  for (const stat of visaStatsSeed) {
    const countryId = countries[stat.countryCode];
    const existing = await prisma.visaStatistics.findFirst({
      where: { scope: VisaStatScope.COUNTRY, countryId, year: stat.year },
    });
    if (!existing) {
      await prisma.visaStatistics.create({
        data: {
          scope: VisaStatScope.COUNTRY,
          countryId,
          reportingPeriod: stat.reportingPeriod,
          year: stat.year,
          totalApplications: stat.totalApplications,
          approvedCount: stat.approvedCount,
          refusedCount: stat.refusedCount,
          pendingCount: stat.pendingCount,
          approvalRate: stat.approvalRate,
          sourceName: stat.sourceName,
          verificationStatus: VerificationStatus.VERIFIED,
          verifiedByAdminId: admin.id,
          verifiedAt: new Date(),
        },
      });
    }
  }
  console.log('✅ Official Country Visa Statistics seeded');

  // 4. Seed Sample Universities & Programs
  const universitiesSeed = [
    {
      countryId: countries['GB'],
      name: 'University of Greenwich',
      slug: 'university-of-greenwich',
      city: 'London',
      qsRanking: 651,
      tuitionMinUsd: 19000,
      tuitionMaxUsd: 23000,
      acceptanceRate: 68.5,
      isPublic: true,
      scholarshipAvailable: true,
      website: 'https://www.gre.ac.uk',
      description: 'Popular UK university in London offering practical computing and business degrees.',
      programs: [
        {
          name: 'MSc Data Science',
          degreeLevel: DegreeLevel.MASTER,
          subjectArea: 'Computer Science & Data',
          durationMonths: 12,
          tuitionFeeUsd: 21500,
          intakes: ['September', 'January'],
          req: {
            minCgpa: 2.8,
            cgpaScale: 4.0,
            minIeltsOverall: 6.5,
            minIeltsBand: 5.5,
            moiAccepted: true,
            maxStudyGapYears: 5,
            requiredDocuments: ['TRANSCRIPT', 'CERTIFICATE', 'PASSPORT', 'SOP', 'CV'],
          },
        },
        {
          name: 'BSc (Hons) Computer Science',
          degreeLevel: DegreeLevel.BACHELOR,
          subjectArea: 'Computer Science',
          durationMonths: 36,
          tuitionFeeUsd: 19800,
          intakes: ['September'],
          req: {
            minHscGpa: 3.5,
            minSscGpa: 3.5,
            minIeltsOverall: 6.0,
            minIeltsBand: 5.5,
            moiAccepted: false,
            maxStudyGapYears: 2,
            requiredDocuments: ['TRANSCRIPT', 'CERTIFICATE', 'PASSPORT', 'IELTS_TRF'],
          },
        },
      ],
    },
    {
      countryId: countries['DE'],
      name: 'Technical University of Munich (TUM)',
      slug: 'technical-university-of-munich',
      city: 'Munich',
      qsRanking: 28,
      tuitionMinUsd: 0,
      tuitionMaxUsd: 4500,
      acceptanceRate: 18.0,
      isPublic: true,
      scholarshipAvailable: true,
      website: 'https://www.tum.de',
      description: 'Top-ranked German technical university known for engineering and computer science.',
      programs: [
        {
          name: 'MSc Informatics',
          degreeLevel: DegreeLevel.MASTER,
          subjectArea: 'Computer Science',
          durationMonths: 24,
          tuitionFeeUsd: 4000,
          intakes: ['October', 'April'],
          req: {
            minCgpa: 3.4,
            cgpaScale: 4.0,
            minIeltsOverall: 6.5,
            minIeltsBand: 6.0,
            moiAccepted: false,
            maxStudyGapYears: 3,
            greRequired: false,
            requiredDocuments: ['TRANSCRIPT', 'CERTIFICATE', 'PASSPORT', 'IELTS_TRF', 'SOP', 'CV'],
          },
        },
      ],
    },
    {
      countryId: countries['CA'],
      name: 'University of Windsor',
      slug: 'university-of-windsor',
      city: 'Windsor',
      qsRanking: 547,
      tuitionMinUsd: 18000,
      tuitionMaxUsd: 26000,
      acceptanceRate: 62.0,
      isPublic: true,
      scholarshipAvailable: true,
      website: 'https://www.uwindsor.ca',
      description: 'Comprehensive Canadian public university offering strong Master of Applied Computing.',
      programs: [
        {
          name: 'Master of Applied Computing (MAC)',
          degreeLevel: DegreeLevel.MASTER,
          subjectArea: 'Computer Science',
          durationMonths: 16,
          tuitionFeeUsd: 24000,
          intakes: ['September', 'January', 'May'],
          req: {
            minCgpa: 3.0,
            cgpaScale: 4.0,
            minIeltsOverall: 6.5,
            minIeltsBand: 6.0,
            moiAccepted: false,
            maxStudyGapYears: 4,
            requiredDocuments: ['TRANSCRIPT', 'CERTIFICATE', 'PASSPORT', 'IELTS_TRF', 'CV'],
          },
        },
      ],
    },
  ];

  for (const u of universitiesSeed) {
    const { programs, ...uniData } = u;
    const university = await prisma.university.upsert({
      where: { slug: uniData.slug },
      update: uniData,
      create: uniData,
    });

    for (const p of programs) {
      const { req, ...programData } = p;
      const existingProgram = await prisma.universityProgram.findFirst({
        where: { universityId: university.id, name: programData.name },
      });
      if (!existingProgram) {
        await prisma.universityProgram.create({
          data: {
            ...programData,
            universityId: university.id,
            admissionRequirement: {
              create: req,
            },
          },
        });
      }
    }
  }
  console.log('✅ Sample Universities & Programs seeded');
  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
