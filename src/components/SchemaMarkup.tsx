import React from 'react';

export const SchemaMarkup: React.FC = () => {
  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://samnvya.com/#organization',
        'name': 'SAMNVYA IMS PRIVATE LIMITED',
        'alternateName': 'Samnvya',
        'url': 'https://samnvya.com',
        'logo': 'https://samnvya.com/samnvya-logo.png',
        'slogan': 'The Direct Digital World',
        'description': 'Information Management, ERP, Digital Libraries, and modular SaaS platforms for institutions, government bodies, and enterprises.',
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': '171/251, Pratap Nagar, Sanganer',
          'addressLocality': 'Jaipur',
          'addressRegion': 'Rajasthan',
          'postalCode': '302033',
          'addressCountry': 'IN'
        },
        'contactPoint': {
          '@type': 'ContactPoint',
          'telephone': '+91-9509386565',
          'contactType': 'customer support',
          'email': 'samnvya.ims@gmail.com',
          'areaServed': 'IN',
          'availableLanguage': ['en', 'hi']
        }
      },
      {
        '@type': 'Event',
        '@id': 'https://samnvya.com/#diwali-celebration-2026',
        'name': 'Happy Diwali 2026 Celebration & Digital Greeting Card - Samnvya IMS',
        'alternateName': 'Shubh Deepavali Wishes & Virtual Diya Lighting 2026',
        'description': 'Official Diwali 2026 festive celebration by SAMNVYA IMS Private Limited. Visitors can view, personalize, light virtual diyas, and share festive Diwali greeting cards across India. Live through November 20, 2026.',
        'startDate': '2026-10-28T00:00:00+05:30',
        'endDate': '2026-11-20T23:59:59+05:30',
        'eventStatus': 'https://schema.org/EventScheduled',
        'eventAttendanceMode': 'https://schema.org/OnlineEventAttendanceMode',
        'location': {
          '@type': 'VirtualLocation',
          'url': 'https://samnvya.com'
        },
        'image': 'https://samnvya.com/samnvya-logo.png',
        'organizer': {
          '@id': 'https://samnvya.com/#organization'
        },
        'offers': {
          '@type': 'Offer',
          'price': '0',
          'priceCurrency': 'INR',
          'availability': 'https://schema.org/InStock',
          'validThrough': '2026-11-20T23:59:59+05:30',
          'description': 'Complimentary interactive digital Diwali greeting card and virtual diya lighting.'
        }
      },
      {
        '@type': 'CreativeWork',
        '@id': 'https://samnvya.com/#diwali-card-2026',
        'name': 'Samnvya IMS Digital Diwali Wishes Card 2026',
        'headline': 'Happy Diwali 2026 Wishes & Digital Greeting Card from SAMNVYA IMS Private Limited',
        'description': 'A vibrant festive card featuring animated traditional diyas, personalized greeting generator, Diwali wishes wall, and auspicious blessings from Samnvya IMS.',
        'keywords': 'Diwali card, Diwali wishes 2026, Happy Diwali greeting card, digital Diwali card, Deepavali wishes online, virtual diya lighting, Samnvya IMS Diwali',
        'inLanguage': ['en', 'hi'],
        'creator': {
          '@id': 'https://samnvya.com/#organization'
        },
        'publisher': {
          '@id': 'https://samnvya.com/#organization'
        },
        'expires': '2026-11-20T23:59:59+05:30'
      },
      {
        '@type': 'SoftwareApplication',
        'name': 'Samnvya Institutional ERP & Information Management System',
        'operatingSystem': 'Web, Cloud, Android, iOS',
        'applicationCategory': 'BusinessApplication, EducationalApplication',
        'offers': {
          '@type': 'Offer',
          'price': '0',
          'priceCurrency': 'INR',
          'description': 'Customized SaaS and Enterprise quotation based on institutional scale.'
        },
        'publisher': {
          '@id': 'https://samnvya.com/#organization'
        }
      },
      {
        '@type': 'LocalBusiness',
        'name': 'SAMNVYA IMS PVT. LTD. Headquarters',
        'image': 'https://samnvya.com/samnvya-logo.png',
        'telephone': '+91-9509386565',
        'email': 'samnvya.ims@gmail.com',
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': '171/251, Pratap Nagar, Sanganer',
          'addressLocality': 'Jaipur',
          'addressRegion': 'Rajasthan',
          'postalCode': '302033',
          'addressCountry': 'IN'
        },
        'geo': {
          '@type': 'GeoCoordinates',
          'latitude': 26.8048,
          'longitude': 75.8236
        },
        'openingHoursSpecification': {
          '@type': 'OpeningHoursSpecification',
          'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          'opens': '09:30',
          'closes': '18:30'
        }
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />
  );
};
