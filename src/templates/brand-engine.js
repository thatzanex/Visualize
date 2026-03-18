import { DEFAULT_COLORS } from '../constants/design-tokens';

/**
 * BrandEngine transforms generic AI content into brand-compliant structures.
 */
export class BrandEngine {
  constructor(tokens) {
    this.tokens = tokens;
  }

  /**
   * Applies brand tokens to a slide structure.
   */
  applyToSlide(slide) {
    const colors = this.tokens?.colors || {};
    return {
      ...slide,
      styles: {
        backgroundColor: colors.surface || DEFAULT_COLORS.surface,
        color: colors.text || DEFAULT_COLORS.text,
        borderColor: colors.primary || DEFAULT_COLORS.primary,
        borderRadius: this.tokens?.borderRadius || '0.75rem',
        padding: this.tokens?.spacing || '1.5rem',
        fontFamily: this.tokens?.typography?.body || 'Inter, sans-serif',
      },
    };
  }
}
