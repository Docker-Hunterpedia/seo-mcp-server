export const STRUCTURED_DATA_BEST_PRACTICES = `# Structured Data Best Practices

## What is Structured Data?

Structured data is code (semantic vocabulary) that helps search engines understand the content and context of your webpage. It enables rich results in search engines, including:

- ⭐ Review stars and ratings
- 💰 Product prices and availability
- 📅 Event dates and locations
- 🍳 Recipe cooking times and ratings
- 📰 Article headlines and publish dates
- 🎥 Video thumbnails and durations
- ❓ FAQ accordions
- 🔍 Sitelinks search box

---

## Why JSON-LD?

Google's **preferred format** for structured data is JSON-LD (JavaScript Object Notation for Linked Data).

### Advantages over Microdata/RDFa:
- ✅ Easier to implement (self-contained script tag)
- ✅ Doesn't interfere with HTML structure
- ✅ Easier to maintain and update
- ✅ Can be dynamically generated
- ✅ Google's officially recommended format

### Basic Syntax

\`\`\`html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Your Article Title",
  "description": "Brief description",
  "author": {
    "@type": "Person",
    "name": "Author Name"
  },
  "datePublished": "2026-02-13",
  "image": "https://example.com/image.jpg"
}
</script>
\`\`\`

---

## Common Schema Types

### 1. Article (Blog Posts, News)

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "How to Implement Structured Data",
  "description": "A comprehensive guide to structured data implementation",
  "image": "https://example.com/article-image.jpg",
  "datePublished": "2026-02-13T10:00:00Z",
  "dateModified": "2026-02-13T15:30:00Z",
  "author": {
    "@type": "Person",
    "name": "John Doe",
    "url": "https://example.com/about/john-doe"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Your Brand",
    "logo": {
      "@type": "ImageObject",
      "url": "https://example.com/logo.png"
    }
  }
}
\`\`\`

**Required Properties:**
- headline
- image
- datePublished
- author
- publisher (with logo)

---

### 2. Product (E-commerce)

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Premium Wireless Headphones",
  "image": "https://example.com/product-image.jpg",
  "description": "High-quality wireless headphones with noise cancellation",
  "sku": "WH-1000XM5",
  "brand": {
    "@type": "Brand",
    "name": "AudioBrand"
  },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/products/headphones",
    "priceCurrency": "USD",
    "price": "349.99",
    "availability": "https://schema.org/InStock",
    "priceValidUntil": "2026-12-31"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "127"
  }
}
\`\`\`

**Required Properties:**
- name
- image
- description (or review)
- offers (with price, priceCurrency, availability)

---

### 3. LocalBusiness

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": "The Gourmet Kitchen",
  "image": "https://example.com/restaurant.jpg",
  "description": "Fine dining restaurant specializing in Italian cuisine",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "123 Main Street",
    "addressLocality": "San Francisco",
    "addressRegion": "CA",
    "postalCode": "94102",
    "addressCountry": "US"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "37.7749",
    "longitude": "-122.4194"
  },
  "telephone": "+1-415-555-0123",
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "11:00",
      "closes": "22:00"
    },
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Saturday", "Sunday"],
      "opens": "10:00",
      "closes": "23:00"
    }
  ],
  "priceRange": "$$",
  "servesCuisine": "Italian",
  "acceptsReservations": "true",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.7",
    "reviewCount": "89"
  }
}
\`\`\`

**Required Properties:**
- name
- address
- telephone (or geo coordinates)

---

### 4. Recipe

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": "Classic Chocolate Chip Cookies",
  "image": "https://example.com/cookies.jpg",
  "description": "Soft, chewy chocolate chip cookies with a crispy edge",
  "author": {
    "@type": "Person",
    "name": "Jane Baker"
  },
  "datePublished": "2026-02-13",
  "prepTime": "PT15M",
  "cookTime": "PT12M",
  "totalTime": "PT27M",
  "recipeYield": "24 cookies",
  "recipeIngredient": [
    "2 cups all-purpose flour",
    "1 cup butter, softened",
    "3/4 cup granulated sugar",
    "3/4 cup brown sugar",
    "2 eggs",
    "2 tsp vanilla extract",
    "1 tsp baking soda",
    "1 tsp salt",
    "2 cups chocolate chips"
  ],
  "recipeInstructions": [
    {
      "@type": "HowToStep",
      "text": "Preheat oven to 375°F (190°C)"
    },
    {
      "@type": "HowToStep",
      "text": "Mix butter and sugars until fluffy"
    },
    {
      "@type": "HowToStep",
      "text": "Add eggs and vanilla, mix well"
    }
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "256"
  },
  "nutrition": {
    "@type": "NutritionInformation",
    "calories": "180 calories"
  }
}
\`\`\`

**Required Properties:**
- name
- image
- author

**Recommended:**
- prepTime, cookTime, totalTime (ISO 8601 duration format)
- recipeIngredient
- recipeInstructions

---

### 5. Event

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Web Development Conference 2026",
  "description": "Annual conference for web developers and designers",
  "image": "https://example.com/event.jpg",
  "startDate": "2026-09-15T09:00:00-07:00",
  "endDate": "2026-09-17T17:00:00-07:00",
  "eventStatus": "https://schema.org/EventScheduled",
  "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
  "location": {
    "@type": "Place",
    "name": "Convention Center",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "123 Conference Blvd",
      "addressLocality": "San Francisco",
      "addressRegion": "CA",
      "postalCode": "94102",
      "addressCountry": "US"
    }
  },
  "organizer": {
    "@type": "Organization",
    "name": "Web Dev Association",
    "url": "https://example.com"
  },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/tickets",
    "price": "299",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock",
    "validFrom": "2026-02-13"
  }
}
\`\`\`

**Required Properties:**
- name
- startDate
- location (or virtualLocation for online events)

---

### 6. FAQ

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is structured data?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Structured data is code that helps search engines understand your content and display rich results in search."
      }
    },
    {
      "@type": "Question",
      "name": "Which format should I use?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Google recommends JSON-LD format for structured data implementation."
      }
    }
  ]
}
\`\`\`

**Best for:**
- FAQ pages
- Product pages with common questions
- Support documentation

---

### 7. HowTo

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Implement Structured Data",
  "description": "Step-by-step guide to adding structured data to your website",
  "image": "https://example.com/guide.jpg",
  "totalTime": "PT30M",
  "step": [
    {
      "@type": "HowToStep",
      "name": "Choose schema type",
      "text": "Identify which Schema.org type best matches your content",
      "image": "https://example.com/step1.jpg"
    },
    {
      "@type": "HowToStep",
      "name": "Write JSON-LD",
      "text": "Create a script tag with type='application/ld+json' and your structured data",
      "image": "https://example.com/step2.jpg"
    },
    {
      "@type": "HowToStep",
      "name": "Test with Google",
      "text": "Use Google Rich Results Test to validate your implementation",
      "url": "https://search.google.com/test/rich-results"
    }
  ]
}
\`\`\`

**Best for:**
- Tutorial content
- DIY guides
- Technical how-to articles

---

### 8. VideoObject

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "Introduction to Structured Data",
  "description": "Learn structured data basics in 5 minutes",
  "thumbnailUrl": "https://example.com/thumbnail.jpg",
  "uploadDate": "2026-02-13T10:00:00Z",
  "duration": "PT5M30S",
  "contentUrl": "https://example.com/video.mp4",
  "embedUrl": "https://example.com/embed/video",
  "interactionStatistic": {
    "@type": "InteractionCounter",
    "interactionType": "https://schema.org/WatchAction",
    "userInteractionCount": "1234"
  }
}
\`\`\`

**Required Properties:**
- name
- description
- thumbnailUrl
- uploadDate

---

### 9. Organization (Sitewide)

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Your Company",
  "url": "https://example.com",
  "logo": "https://example.com/logo.png",
  "description": "Leading provider of web development tools",
  "sameAs": [
    "https://twitter.com/yourcompany",
    "https://facebook.com/yourcompany",
    "https://linkedin.com/company/yourcompany"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+1-415-555-0123",
    "contactType": "Customer Service",
    "availableLanguage": ["English", "Spanish"]
  }
}
\`\`\`

**Place on:** Homepage, footer of all pages

---

### 10. BreadcrumbList

\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://example.com"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Products",
      "item": "https://example.com/products"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "Laptops",
      "item": "https://example.com/products/laptops"
    }
  ]
}
\`\`\`

**Benefits:**
- Shows navigation path in search results
- Improves user experience
- Helps Google understand site structure

---

## Rich Results Eligibility

Not all structured data guarantees rich results. Google has specific requirements:

### Review Stars (AggregateRating)
- ✅ Minimum 2 reviews required
- ✅ Reviews must be from real users
- ❌ Don't show self-reviews or fake reviews
- ❌ Don't use rating="5.0" reviewCount="1"

### Products
- ✅ Must have price, availability
- ✅ Image required
- ✅ Can include reviews/ratings

### Recipes
- ✅ Must have image, author
- ✅ Prep/cook time recommended
- ✅ Ingredients list recommended

### FAQs
- ✅ Minimum 2 questions
- ✅ Questions must match page content
- ❌ Don't use for ads or promotional content

---

## Common Mistakes to Avoid

1. **Misleading Information**
   - ❌ Fake reviews or ratings
   - ❌ Incorrect prices
   - ❌ Wrong event dates
   - **Result**: Google penalties, loss of rich results

2. **Missing Required Properties**
   - Article missing author/publisher
   - Product missing price/availability
   - **Fix**: Check Schema.org requirements

3. **Invalid JSON Syntax**
   - Missing commas
   - Trailing commas
   - Unescaped quotes
   - **Fix**: Use JSON validator

4. **Wrong Schema Type**
   - Using "Article" for product pages
   - Using "Product" for blog posts
   - **Fix**: Match type to content

5. **Content Mismatch**
   - Structured data doesn't match visible content
   - Hidden content in structured data
   - **Result**: Google ignores the data

6. **Relative URLs**
   - Using "/image.jpg" instead of "https://example.com/image.jpg"
   - **Fix**: Always use absolute URLs

7. **Duplicate @id Values**
   - Same @id on multiple pages
   - **Fix**: Make @id unique per entity

8. **Not Testing**
   - Deploying without validation
   - **Fix**: Always test with Google Rich Results Test

---

## Testing & Validation

### Tools
1. **Google Rich Results Test** (Primary)
   - URL: https://search.google.com/test/rich-results
   - Tests rich result eligibility
   - Shows preview of how it appears

2. **Schema Markup Validator**
   - URL: https://validator.schema.org/
   - Validates JSON-LD syntax
   - Checks Schema.org compliance

3. **Google Search Console**
   - Monitor rich results performance
   - Get enhancement reports
   - See errors and warnings

### Testing Checklist
- [ ] Valid JSON-LD syntax (no parse errors)
- [ ] All required properties present
- [ ] No forbidden or hidden content
- [ ] URLs are absolute (https://)
- [ ] Data matches visible page content
- [ ] Images meet size requirements
- [ ] Dates use ISO 8601 format
- [ ] Rich result preview looks correct

---

## Framework-Specific Implementation

### Next.js

\`\`\`typescript
// app/products/[id]/page.tsx
export async function generateMetadata({ params }) {
  const product = await getProduct(params.id);
  
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }) {
  const product = await getProduct(params.id);
  
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image,
    description: product.description,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };
  
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* Component content */}
    </>
  );
}
\`\`\`

### Nuxt 3

\`\`\`typescript
// pages/products/[id].vue
<script setup lang="ts">
const route = useRoute();
const product = await getProduct(route.params.id);

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  image: product.image,
  description: product.description,
};

useHead({
  script: [
    {
      type: "application/ld+json",
      children: JSON.stringify(structuredData),
    },
  ],
});
</script>
\`\`\`

---

## Best Practices Summary

1. **Use JSON-LD** - Google's preferred format
2. **Test before deploying** - Use Google Rich Results Test
3. **Match visible content** - Structured data must reflect page content
4. **Include all required properties** - Check Schema.org documentation
5. **Use absolute URLs** - Include full https:// URLs
6. **Don't fake data** - No fake reviews, incorrect prices, etc.
7. **Keep it current** - Update structured data when content changes
8. **Monitor in Search Console** - Track performance and errors
9. **Use specific types** - Most specific Schema.org type available
10. **Combine multiple types** - One page can have multiple structured data blocks
`;
