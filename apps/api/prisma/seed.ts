import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9а-яіїєґ]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  console.log('Seeding database...');

  await prisma.ticketType.deleteMany();
  await prisma.event.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.category.deleteMany();
  await prisma.organizer.deleteMany();

  const categoriesData = [
    { name: 'Music', slug: 'music', icon: '🎵' },
    { name: 'Tech', slug: 'tech', icon: '💻' },
    { name: 'Sport', slug: 'sport', icon: '⚽' },
    { name: 'Theatre', slug: 'theatre', icon: '🎭' },
    { name: 'Food & Drink', slug: 'food-drink', icon: '🍷' },
    { name: 'Business', slug: 'business', icon: '💼' },
  ];
  await prisma.category.createMany({ data: categoriesData });
  const categories = await prisma.category.findMany();
  console.log('  categories: ' + categories.length);

  const venuesData = [
    { name: 'Palats Sportu', address: 'Sportyvna Square, 1', city: 'Kyiv', country: 'Ukraine', latitude: 50.4286, longitude: 30.5227, capacity: 10000 },
    { name: 'Lviv Opera House', address: 'Svobody Ave, 28', city: 'Lviv', country: 'Ukraine', latitude: 49.8443, longitude: 24.0264, capacity: 1000 },
    { name: 'UNIT.City Hub', address: 'Dorohozhytska St, 3', city: 'Kyiv', country: 'Ukraine', latitude: 50.4633, longitude: 30.4506, capacity: 500 },
    { name: 'Odesa Sea Terminal', address: 'Prymorska St, 6', city: 'Odesa', country: 'Ukraine', latitude: 46.4886, longitude: 30.7397, capacity: 2000 },
  ];
  await prisma.venue.createMany({ data: venuesData });
  const venues = await prisma.venue.findMany();
  const venueByName: Record<string, (typeof venues)[number]> = Object.fromEntries(
    venues.map((v) => [v.name, v]),
  );
  console.log('  venues: ' + venues.length);

  const organizerUser = await prisma.user.upsert({
    where: { email: 'organizer@eventhub.dev' },
    update: {},
    create: {
      email: 'organizer@eventhub.dev',
      passwordHash: await bcrypt.hash('password123', 12),
      name: 'EventHub Productions',
      role: 'ORGANIZER',
      emailVerified: true,
    },
  });
  const organizer = await prisma.organizer.create({
    data: {
      userId: organizerUser.id,
      displayName: 'EventHub Productions',
      bio: 'We create the best events in the country.',
      verified: true,
    },
  });
  console.log('  organizer: 1');

  const now = new Date();
  const daysFromNow = (d: number, hour = 19) => {
    const date = new Date(now);
    date.setDate(date.getDate() + d);
    date.setHours(hour, 0, 0, 0); // clean start time (e.g. 19:00)
    return date;
  };

  const eventsData = [
    { title: 'Indie Night: Live Sessions', category: 'music', venue: 'Palats Sportu', days: 14, hour: 20, durationH: 4, cover: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800', desc: 'An evening of live indie music with top bands from across the country.', tickets: [{ name: 'General', price: 50000 }, { name: 'VIP', price: 120000 }] },
    { title: 'DevConf 2026', category: 'tech', venue: 'UNIT.City Hub', days: 30, hour: 9, durationH: 8, cover: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', desc: 'The biggest developer conference: AI, web, devops.', tickets: [{ name: 'Standard', price: 80000 }, { name: 'Pro', price: 150000 }] },
    { title: 'Carmen — Opera Gala', category: 'theatre', venue: 'Lviv Opera House', days: 21, hour: 19, durationH: 3, cover: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800', desc: 'A classic production of Carmen at the Lviv Opera.', tickets: [{ name: 'Balcony', price: 40000 }, { name: 'Parterre', price: 90000 }] },
    { title: 'Wine & Jazz Evening', category: 'food-drink', venue: 'Odesa Sea Terminal', days: 10, hour: 18, durationH: 5, cover: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800', desc: 'Wine tasting with live jazz by the sea.', tickets: [{ name: 'Entry', price: 60000 }] },
    { title: 'Startup Pitch Day', category: 'business', venue: 'UNIT.City Hub', days: 45, hour: 10, durationH: 6, cover: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800', desc: 'Startups pitch to investors. Networking and opportunities.', tickets: [{ name: 'Attendee', price: 30000 }] },
    { title: 'Electronic Beats Festival', category: 'music', venue: 'Palats Sportu', days: 60, hour: 21, durationH: 10, cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800', desc: 'The biggest electronic music festival this summer.', tickets: [{ name: 'Day Pass', price: 100000 }, { name: 'Weekend', price: 180000 }, { name: 'VIP', price: 350000 }] },
    { title: 'Jazz & Soul Brunch', category: 'food-drink', venue: 'Odesa Sea Terminal', days: 7, hour: 12, durationH: 4, cover: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', desc: 'A relaxed Sunday brunch with smooth jazz and soul classics.', tickets: [{ name: 'Brunch', price: 45000 }] },
    { title: 'AI & Machine Learning Summit', category: 'tech', venue: 'UNIT.City Hub', days: 38, hour: 9, durationH: 9, cover: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800', desc: 'Leading researchers and engineers share the future of AI.', tickets: [{ name: 'Standard', price: 90000 }, { name: 'VIP', price: 200000 }] },
    { title: 'Champions League Final Screening', category: 'sport', venue: 'Palats Sportu', days: 18, hour: 21, durationH: 3, cover: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800', desc: 'Watch the final on a giant screen with thousands of fans.', tickets: [{ name: 'Standing', price: 25000 }, { name: 'Seated', price: 50000 }] },
    { title: 'Shakespeare: Hamlet', category: 'theatre', venue: 'Lviv Opera House', days: 27, hour: 19, durationH: 3, cover: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=800', desc: 'A bold new staging of the timeless tragedy.', tickets: [{ name: 'Balcony', price: 35000 }, { name: 'Stalls', price: 75000 }] },
    { title: 'Founders Networking Mixer', category: 'business', venue: 'UNIT.City Hub', days: 12, hour: 18, durationH: 4, cover: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800', desc: 'Meet founders, investors and operators over drinks.', tickets: [{ name: 'Entry', price: 20000 }] },
    { title: 'Summer Rooftop Rave', category: 'music', venue: 'Odesa Sea Terminal', days: 50, hour: 22, durationH: 6, cover: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800', desc: 'Dance under the stars with top DJs all night long.', tickets: [{ name: 'Early Bird', price: 40000 }, { name: 'Regular', price: 60000 }, { name: 'VIP', price: 150000 }] },
  ];

  let eventCount = 0;
  for (const e of eventsData) {
    const category = categories.find((c) => c.slug === e.category);
    const venue = venueByName[e.venue];
    if (!category || !venue) continue;

    const startsAt = daysFromNow(e.days, e.hour);
    const endsAt = new Date(startsAt);
    endsAt.setHours(endsAt.getHours() + e.durationH);

    await prisma.event.create({
      data: {
        title: e.title,
        slug: slugify(e.title),
        description: e.desc,
        coverUrl: e.cover,
        status: 'PUBLISHED',
        startsAt,
        endsAt,
        organizerId: organizer.id,
        categoryId: category.id,
        venueId: venue.id,
        ticketTypes: {
          create: e.tickets.map((t) => ({
            name: t.name,
            priceCents: t.price,
            currency: 'USD',
            quantity: 100,
          })),
        },
      },
    });
    eventCount++;
  }
  console.log('  events: ' + eventCount);
  console.log('Seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
