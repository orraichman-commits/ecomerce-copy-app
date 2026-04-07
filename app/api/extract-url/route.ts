import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ success: false, error: 'URL is required' });

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid URL format' });
    }

    let html: string;
    try {
      const response = await fetch(parsedUrl.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'he-IL,he;q=0.9,en-US;q=0.8,en;q=0.7',
          'Accept-Encoding': 'gzip, deflate, br',
          'Cache-Control': 'no-cache',
        },
        signal: AbortSignal.timeout(12000),
      });

      if (!response.ok) {
        if (response.status === 403) {
          return NextResponse.json({
            success: false,
            error: 'גישה נחסמה (403)',
            blockedReason: 'האתר חוסם בקשות אוטומטיות. אתרים כמו Amazon, Shopify ו-WooCommerce מוגנים ב-anti-bot. לא ניתן לחלץ מידע.',
          });
        }
        if (response.status === 404) return NextResponse.json({ success: false, error: 'הדף לא נמצא (404)' });
        return NextResponse.json({ success: false, error: `שגיאת HTTP ${response.status}` });
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) return NextResponse.json({ success: false, error: 'הURL לא מפנה לדף HTML' });

      html = await response.text();
    } catch (error: unknown) {
      const err = error as { name?: string; message?: string };
      if (err.name === 'TimeoutError') return NextResponse.json({ success: false, error: 'הבקשה פגה. האתר איטי מדי או חסם את הבקשה.' });
      return NextResponse.json({ success: false, error: `שגיאת רשת: ${err.message || 'לא ידוע'}` });
    }

    const $ = cheerio.load(html);

    // --- Try to extract reviews from JSON-LD structured data first ---
    const jsonLdReviews: string[] = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const raw = $(el).html() || '';
        const data = JSON.parse(raw);
        const objects = Array.isArray(data) ? data : [data];
        for (const obj of objects) {
          // Product schema with reviews
          const reviewList = obj.review || obj.reviews || (obj['@graph'] && obj['@graph'].find((g: {['@type']?: string}) => g['@type'] === 'Product')?.review) || [];
          const reviews = Array.isArray(reviewList) ? reviewList : [reviewList];
          for (const r of reviews) {
            const body = r?.reviewBody || r?.description || r?.text;
            if (body && typeof body === 'string' && body.length > 20 && body.length < 600) {
              jsonLdReviews.push(body.trim());
            }
          }
          // AggregateRating
          if (obj.aggregateRating?.ratingValue) {
            // Note the rating but don't add as review text
          }
        }
      } catch {
        // Invalid JSON-LD, skip
      }
    });

    // Remove noise elements
    $('script, style, nav, footer, header, .cookie-banner, .cookie-notice, .popup, .modal, iframe, .site-header, .site-footer, .breadcrumb, .pagination').remove();

    // --- Title ---
    // og:title is preferred over raw <title> which often includes " | Store Name" suffixes
    const title =
      $('h1').first().text().trim() ||
      $('meta[property="og:title"]').attr('content')?.trim() ||
      $('title').text().trim() ||
      '';

    // --- Description ---
    const ogDescription = $('meta[property="og:description"]').attr('content') || '';
    const metaDescription = $('meta[name="description"]').attr('content') || '';

    const descriptionSelectors = [
      '[itemprop="description"]',
      '.product-description',
      '.product__description',
      '.product-single__description',
      '.woocommerce-product-details__short-description',
      '#product-description',
      '[data-testid="product-description"]',
      '[class*="product-desc"]',
      '[class*="productDesc"]',
      '[id*="product-desc"]',
      '.product-info__description',
      '.product-details__description',
      '[class*="product-info"]',
      '[class*="productInfo"]',
      '.description',
      '[class*="description"]:not(meta)',
    ];

    let description = '';
    for (const sel of descriptionSelectors) {
      const text = $(sel).first().text().trim();
      if (text && text.length > 50) { description = text.substring(0, 2000); break; }
    }
    if (!description) description = ogDescription || metaDescription || '';

    // --- Selling points ---
    const sellingPoints: string[] = [];
    const seenSellingPoints = new Set<string>();
    const spSelectors = [
      '.product-features li',
      '.product-benefits li',
      '.features li',
      '.benefits li',
      '[class*="feature"] li',
      '[class*="benefit"] li',
      '[class*="highlight"] li',
      '.product-description ul li',
      '.product__description ul li',
      '[itemprop="description"] ul li',
      '[class*="product-info"] ul li',
      '[class*="product-detail"] ul li',
    ];
    for (const sel of spSelectors) {
      $(sel).each((_, el) => {
        const text = $(el).text().trim();
        const normalized = text.toLowerCase();
        if (
          text.length > 8 &&
          text.length < 200 &&
          sellingPoints.length < 12 &&
          !seenSellingPoints.has(normalized)
        ) {
          sellingPoints.push(text);
          seenSellingPoints.add(normalized);
        }
      });
    }

    // --- Reviews from HTML ---
    const htmlReviews: string[] = [];
    const reviewSelectors = [
      // WooCommerce
      '.woocommerce-review__text',
      '#reviews .comment-text p',
      '.review_comment_text',
      // Generic class-based
      '[itemprop="reviewBody"]',
      '[class*="review-text"]',
      '[class*="review-body"]',
      '[class*="review-content"]',
      '[class*="reviewText"]',
      '[class*="reviewBody"]',
      '[class*="reviewContent"]',
      // Testimonials
      '[class*="testimonial-text"]',
      '[class*="testimonialText"]',
      '[class*="testimonial-content"]',
      // Comment patterns
      '.comment-content p',
      '[class*="comment-text"]',
      // General review containers
      '[id*="review"] p',
      '[class*="review"] p',
      '[id*="testimonial"] p',
      '[class*="testimonial"] p',
    ];

    for (const sel of reviewSelectors) {
      $(sel).each((_, el) => {
        const text = $(el).text().trim();
        // Filter: real review text, not UI labels
        if (
          text.length > 25 &&
          text.length < 600 &&
          htmlReviews.length < 8 &&
          !text.match(/^(ביקורות|reviews|write a review|כתוב ביקורת|rated|דירוג|stars|כוכבים|\d+\/\d+)$/i)
        ) {
          htmlReviews.push(text);
        }
      });
    }

    // Combine: prefer JSON-LD reviews (more reliable), then HTML
    const reviews = [...new Set([...jsonLdReviews, ...htmlReviews])].slice(0, 8);

    if (!title && !description && sellingPoints.length === 0 && reviews.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'לא ניתן לחלץ מידע מהדף',
        blockedReason: 'הדף ככל הנראה נטען על ידי JavaScript (SPA/React) שדורש דפדפן אמיתי, או שמבנה הדף לא מוכר.',
      });
    }

    return NextResponse.json({
      success: true,
      title: title.substring(0, 200),
      description: description.substring(0, 2000),
      sellingPoints: sellingPoints.slice(0, 10),
      reviews,
      reviewsFound: reviews.length,
    });
  } catch {
    return NextResponse.json({ success: false, error: 'שגיאת שרת בחילוץ הURL' });
  }
}
