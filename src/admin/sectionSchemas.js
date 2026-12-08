// One place that describes every section type: its label, starter content and editable fields.
// The Section Builder draws its forms from this, so adding a field here adds it to the admin.
const t = (key, label, extra = {}) => ({ kind: 'text', key, label, ...extra });
const a = (key, label, extra = {}) => ({ kind: 'area', key, label, ...extra });
const img = (key, label, extra = {}) => ({ kind: 'image', key, label, ...extra });
const lines = (key, label, extra = {}) => ({ kind: 'lines', key, label, ...extra });
const tog = (key, label, extra = {}) => ({ kind: 'toggle', key, label, ...extra });
const sel = (key, label, options, extra = {}) => ({ kind: 'select', key, label, options, ...extra });
const num = (key, label, extra = {}) => ({ kind: 'number', key, label, ...extra });
const rep = (key, label, fields, newItem, extra = {}) => ({ kind: 'repeater', key, label, fields, newItem, ...extra });

export const SECTION_TYPES = {
  hero: {
    label: 'Hero (top banner)',
    group: 'Main',
    defaults: { badge: '', primary_cta_label: 'Get Free Audit', primary_cta_link: '/contact?type=audit', secondary_cta_label: '', secondary_cta_link: '', panel_title: '', panel_items: [], image_url: '' },
    fields: [
      t('badge', 'Small badge text'),
      t('primary_cta_label', 'Main button text'), t('primary_cta_link', 'Main button link', { placeholder: '/contact' }),
      t('secondary_cta_label', 'Second button text'), t('secondary_cta_link', 'Second button link'),
      t('panel_title', 'Side panel title'), lines('panel_items', 'Side panel points'),
      img('image_url', 'Hero image (optional)')
    ]
  },
  capabilities_strip: {
    label: 'Capabilities strip',
    group: 'Main',
    defaults: { items: [{ title: 'New item', detail: '' }] },
    fields: [rep('items', 'Items', [t('title', 'Title'), t('detail', 'Detail')], () => ({ title: 'New item', detail: '' }), { titleKey: 'title' })]
  },
  packages: {
    label: 'Packages / pricing cards',
    group: 'Main',
    defaults: { packages: [{ id: '', name: 'New package', summary: '', features: [] }], cta_label: 'Discuss this package' },
    fields: [
      t('cta_label', 'Button text on each card'),
      rep('packages', 'Packages', [t('name', 'Package name'), a('summary', 'Summary', { rows: 3 }), lines('features', 'Features')], () => ({ id: '', name: 'New package', summary: '', features: [] }), { titleKey: 'name' })
    ]
  },
  portfolio_grid: {
    label: 'Portfolio grid',
    group: 'Main',
    defaults: { limit: 3, cta_label: 'View all work', cta_link: '/portfolio' },
    fields: [num('limit', 'How many projects to show', { min: 1, max: 24 }), t('cta_label', 'Button text'), t('cta_link', 'Button link')]
  },
  custom_vs_apps: {
    label: 'Custom vs apps (comparison points)',
    group: 'Main',
    defaults: { points: [{ title: 'New point', description: '' }] },
    fields: [rep('points', 'Points', [t('title', 'Title'), a('description', 'Description', { rows: 3 })], () => ({ title: 'New point', description: '' }), { titleKey: 'title' })]
  },
  industries: {
    label: 'Industries',
    group: 'Main',
    defaults: { industries: [{ name: 'New industry', description: '' }] },
    fields: [rep('industries', 'Industries', [t('name', 'Name'), a('description', 'Description', { rows: 2 })], () => ({ name: 'New industry', description: '' }), { titleKey: 'name' })]
  },
  process_steps: {
    label: 'Process steps',
    group: 'Main',
    defaults: { steps: [{ step: '01', title: 'New step', description: '' }] },
    fields: [rep('steps', 'Steps', [t('step', 'Number (e.g. 01)'), t('title', 'Title'), a('description', 'Description', { rows: 3 })], () => ({ step: '', title: 'New step', description: '' }), { titleKey: 'title' })]
  },
  support_handover: {
    label: 'Support & handover list',
    group: 'Main',
    defaults: { items: [], cta_label: '', cta_link: '/contact' },
    fields: [lines('items', 'Points'), t('cta_label', 'Button text'), t('cta_link', 'Button link')]
  },
  audit_cta: {
    label: 'Free audit call-to-action',
    group: 'Main',
    defaults: { cta_label: 'Request Free Audit', cta_link: '/contact?type=audit' },
    fields: [t('cta_label', 'Button text'), t('cta_link', 'Button link')]
  },
  faq: {
    label: 'FAQ',
    group: 'Main',
    defaults: { faqs: [{ question: 'New question', answer: '' }] },
    fields: [rep('faqs', 'Questions', [t('question', 'Question'), a('answer', 'Answer', { rows: 3 })], () => ({ question: 'New question', answer: '' }), { titleKey: 'question' })]
  },
  reviews_grid: {
    label: 'Reviews (approved only)',
    group: 'Main',
    defaults: {},
    fields: [],
    note: 'Shows only reviews you approve in the Reviews tab. Nothing fake is ever shown.'
  },
  cta_banner: {
    label: 'Call-to-action banner',
    group: 'Main',
    defaults: { primary_label: 'Start a project', primary_link: '/contact', use_whatsapp: false, secondary_label: '' },
    fields: [t('primary_label', 'Main button text'), t('primary_link', 'Main button link'), tog('use_whatsapp', 'Show WhatsApp button (needs number in Settings)'), t('secondary_label', 'Second button text')]
  },
  rich_text: {
    label: 'Text block',
    group: 'Content',
    defaults: { eyebrow: '', body: '', cta_label: '', cta_link: '', width: 'narrow' },
    fields: [t('eyebrow', 'Small label above title'), a('body', 'Text (blank line = new paragraph)', { rows: 8 }), sel('width', 'Width', [{ value: 'narrow', label: 'Narrow (easy to read)' }, { value: 'wide', label: 'Wide' }]), t('cta_label', 'Button text (optional)'), t('cta_link', 'Button link')]
  },
  image_text: {
    label: 'Image + text',
    group: 'Content',
    defaults: { eyebrow: '', body: '', image_url: '', image_alt: '', image_position: 'right', cta_label: '', cta_link: '' },
    fields: [t('eyebrow', 'Small label above title'), a('body', 'Text', { rows: 6 }), img('image_url', 'Image'), t('image_alt', 'Image description (for SEO)'), sel('image_position', 'Image side', ['right', 'left']), t('cta_label', 'Button text (optional)'), t('cta_link', 'Button link')]
  },
  gallery: {
    label: 'Image gallery',
    group: 'Content',
    defaults: { columns: 3, images: [] },
    fields: [
      sel('columns', 'Columns on desktop', [{ value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4' }]),
      { kind: 'images', key: 'images', label: 'Images' }
    ]
  },
  video: {
    label: 'Video (YouTube / Vimeo / mp4)',
    group: 'Content',
    defaults: { video_url: '' },
    fields: [t('video_url', 'Video link', { hint: 'YouTube, Vimeo or a direct .mp4/.webm link' })]
  },
  stats: {
    label: 'Numbers / stats',
    group: 'Content',
    defaults: { items: [] },
    fields: [rep('items', 'Numbers', [t('value', 'Number (e.g. 25+)'), t('label', 'Label')], () => ({ value: '', label: '' }), { titleKey: 'label' })],
    note: 'Use only real numbers. Do not invent clients or results.'
  },
  custom_html: {
    label: 'Custom HTML',
    group: 'Advanced',
    defaults: { html: '<p>Your HTML here</p>' },
    fields: [a('html', 'HTML', { rows: 12, mono: true, hint: 'Cleaned automatically: scripts, iframes, forms and <style> are removed for safety. Use "Custom CSS" for styling.' })]
  }
};

export const SECTION_GROUPS = ['Main', 'Content', 'Advanced'];

export function newSection(type, pageSlug, order) {
  const def = SECTION_TYPES[type];
  const id = `sec-${pageSlug}-${type}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  return {
    id,
    page_slug: pageSlug,
    section_type: type,
    title: type === 'hero' || type === 'reviews_grid' ? '' : def.label.split(' (')[0],
    subtitle: '',
    enabled: true,
    sort_order: order,
    content: JSON.parse(JSON.stringify(def.defaults)),
    style: {}
  };
}
