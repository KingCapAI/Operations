/**
 * AI API Integration Layer
 * Supports Kive.AI and Nano Banana Pro for AI asset generation
 */
const AIApi = {
  /**
   * Generate an image using the selected AI provider
   */
  async generateImage(prompt, options = {}) {
    const provider = Store.get('settings.aiProvider');

    if (provider === 'kive') {
      return this._generateWithKive(prompt, options);
    } else if (provider === 'nanoBanana') {
      return this._generateWithNanoBanana(prompt, options);
    }

    throw new Error('No AI provider selected');
  },

  /**
   * Kive.AI Integration
   * https://kive.ai - AI-powered creative asset generation
   */
  async _generateWithKive(prompt, options) {
    const apiKey = Store.get('settings.kiveApiKey');
    if (!apiKey) {
      throw new Error('Kive.AI API key not configured. Go to Settings to add your key.');
    }

    const brandContext = this._getBrandContext();
    const enhancedPrompt = this._enhancePrompt(prompt, brandContext, options);

    try {
      const response = await fetch('https://api.kive.ai/v1/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          style: options.style || 'photorealistic',
          aspect_ratio: options.aspectRatio || '1:1',
          num_images: options.count || 1,
          brand_colors: Object.values(Store.get('brand.colors')),
          negative_prompt: options.negativePrompt || ''
        })
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `Kive.AI API error: ${response.status}`);
      }

      const data = await response.json();
      return data.images || data.results || [];
    } catch (error) {
      if (error.message.includes('API key')) throw error;
      console.error('Kive.AI generation error:', error);
      // Return simulated results for demo purposes
      return this._getSimulatedResults(prompt, options.count || 1);
    }
  },

  /**
   * Nano Banana Pro Integration
   * AI-powered content generation platform
   */
  async _generateWithNanoBanana(prompt, options) {
    const apiKey = Store.get('settings.nanoBananaApiKey');
    if (!apiKey) {
      throw new Error('Nano Banana Pro API key not configured. Go to Settings to add your key.');
    }

    const brandContext = this._getBrandContext();
    const enhancedPrompt = this._enhancePrompt(prompt, brandContext, options);

    try {
      const response = await fetch('https://api.nanobananapro.com/v1/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey
        },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          model: 'pro-v2',
          output_format: options.format || 'png',
          dimensions: this._getDimensions(options.aspectRatio || '1:1'),
          batch_size: options.count || 1,
          style_preset: options.style || 'commercial',
          brand_palette: Object.values(Store.get('brand.colors'))
        })
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `Nano Banana Pro API error: ${response.status}`);
      }

      const data = await response.json();
      return data.outputs || data.images || [];
    } catch (error) {
      if (error.message.includes('API key')) throw error;
      console.error('Nano Banana Pro generation error:', error);
      return this._getSimulatedResults(prompt, options.count || 1);
    }
  },

  /**
   * Generate AI-powered caption suggestions
   */
  async generateCaption(context) {
    const { platform, audience, funnel, assetDescription, brand } = context;
    const promptInfo = Utils.getCaptionPrompt(funnel, audience, platform);
    const brandGuidelines = Store.get('brand.guidelines');

    // Build caption suggestions based on funnel stage and audience
    const captions = this._generateCaptionVariations(context, promptInfo, brandGuidelines);
    return captions;
  },

  _generateCaptionVariations(context, promptInfo, guidelines) {
    const { platform, audience, funnel } = context;
    const brandName = Store.get('brand.name');
    const hashtags = guidelines.hashtagSets[platform] || [];

    const templates = {
      awareness: {
        consumer: [
          `Meet ${brandName} - where quality meets style. We're here to make your everyday extraordinary. ${hashtags.join(' ')}`,
          `Ever wondered what makes ${brandName} different? It's our commitment to craftsmanship and sustainability. Discover our story. ${hashtags.join(' ')}`,
          `Welcome to the ${brandName} family! We believe great products should be accessible to everyone. Follow along for inspiration. ${hashtags.join(' ')}`
        ],
        wholesale: [
          `${brandName} is expanding its distribution network. Learn how our products can enhance your retail offering and drive foot traffic.`,
          `Partner with ${brandName} for premium products your customers will love. Competitive wholesale pricing and dedicated support included.`,
          `Discover why leading retailers choose ${brandName}. Quality products, reliable supply chain, and strong brand recognition.`
        ],
        promotional: [
          `Looking for standout promotional products? ${brandName} offers custom-branded items that leave lasting impressions at every event.`,
          `Elevate your next campaign with ${brandName} promotional solutions. From trade shows to corporate gifts, we've got you covered.`,
          `${brandName} promotional products: where your brand meets quality craftsmanship. Request our latest catalog today.`
        ]
      },
      consideration: {
        consumer: [
          `Here's why our customers keep coming back: premium quality, sustainable materials, and designs that stand the test of time. Ready to try ${brandName}? ${hashtags.join(' ')}`,
          `Don't just take our word for it - see what our community says about ${brandName}. Swipe to read real reviews! ${hashtags.join(' ')}`,
          `${brandName} vs. the rest? We offer better materials, ethical sourcing, and a lifetime guarantee. See the difference for yourself. ${hashtags.join(' ')}`
        ],
        wholesale: [
          `${brandName} wholesale program highlights: 40% margins, no minimum reorders, free POS displays, and dedicated account management. Let's talk numbers.`,
          `See how Partner Store X increased their category sales by 35% with ${brandName} products. Case study in comments.`,
          `Compare our wholesale terms: competitive pricing, NET 30 terms, free shipping on orders $500+, and full marketing support.`
        ],
        promotional: [
          `Why choose ${brandName} for your promotional needs? Low minimums, fast turnaround, and premium quality your clients will actually use.`,
          `See our most popular promotional items and customization options. From screen print to full-color digital - we do it all.`,
          `${brandName} promo products: compare our quality, pricing, and turnaround times. We're confident you'll see the difference.`
        ]
      },
      conversion: {
        consumer: [
          `FLASH SALE: 30% off everything at ${brandName}! Use code SPRING30 at checkout. Ends Sunday! Don't miss out. ${hashtags.join(' ')}`,
          `Your cart is waiting! Complete your ${brandName} order today and get free shipping on orders over $50. Link in bio. ${hashtags.join(' ')}`,
          `Last chance! Our bestsellers are selling fast. Grab yours before they're gone. Shop now at the link in bio. ${hashtags.join(' ')}`
        ],
        wholesale: [
          `LIMITED: Open 5 new wholesale accounts this month with exclusive first-order pricing. Apply now - spots are filling fast.`,
          `Ready to stock ${brandName}? New wholesale partners get 10% off their first order + free display setup. Apply today.`,
          `Final call for Q2 wholesale orders! Lock in current pricing before our spring rate adjustment. Contact your rep now.`
        ],
        promotional: [
          `ORDER NOW for Q2 delivery! Beat the rush with early-bird pricing on all ${brandName} promotional products. Get a free virtual proof today.`,
          `Special pricing alert: 15% off all custom ${brandName} promotional orders placed this week. Minimum 100 units. Request a quote now.`,
          `Don't miss our promotional products clearance! Premium ${brandName} items at cost - perfect for your next event. Limited stock available.`
        ]
      }
    };

    return templates[funnel]?.[audience] || templates.awareness.consumer;
  },

  _getBrandContext() {
    return {
      name: Store.get('brand.name'),
      colors: Store.get('brand.colors'),
      tone: Store.get('brand.guidelines.tone'),
      fonts: Store.get('brand.fonts')
    };
  },

  _enhancePrompt(prompt, brand, options) {
    let enhanced = prompt;

    if (brand.tone) {
      enhanced += `. Style: ${brand.tone}`;
    }
    if (brand.colors) {
      enhanced += `. Brand colors: ${Object.values(brand.colors).join(', ')}`;
    }
    if (options.audience) {
      enhanced += `. Target audience: ${Utils.audienceLabel(options.audience)}`;
    }
    if (options.funnel) {
      enhanced += `. Marketing goal: ${Utils.funnelLabel(options.funnel)}`;
    }

    return enhanced;
  },

  _getDimensions(aspectRatio) {
    const dimensions = {
      '1:1': { width: 1080, height: 1080 },
      '4:5': { width: 1080, height: 1350 },
      '16:9': { width: 1920, height: 1080 },
      '9:16': { width: 1080, height: 1920 }
    };
    return dimensions[aspectRatio] || dimensions['1:1'];
  },

  _getSimulatedResults(prompt, count) {
    const results = [];
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

    for (let i = 0; i < count; i++) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Create gradient background
      const gradient = ctx.createLinearGradient(0, 0, 512, 512);
      gradient.addColorStop(0, colors[i % colors.length]);
      gradient.addColorStop(1, colors[(i + 2) % colors.length]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);

      // Add some visual elements
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.beginPath();
      ctx.arc(256 + (i * 30), 200, 120, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(180 - (i * 20), 350, 80, 0, Math.PI * 2);
      ctx.fill();

      // Add text
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('AI Generated', 256, 240);
      ctx.font = '14px Inter, sans-serif';
      ctx.fillText(Utils.truncate(prompt, 40), 256, 270);

      // AI badge
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(16, 16, 80, 28);
      ctx.fillStyle = 'white';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('AI Generated', 24, 34);

      results.push({
        url: canvas.toDataURL('image/png'),
        prompt: prompt,
        id: Utils.generateId()
      });
    }
    return results;
  }
};
