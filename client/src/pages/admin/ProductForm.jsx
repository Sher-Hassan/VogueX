import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ImagePlus, X } from 'lucide-react';
import api, { getErrorMessage } from '../../api/axios.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import PageSpinner from '../../components/PageSpinner.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { CATEGORIES, getCategoryGroup, getCardLabel } from '../../utils/categories.js';
import { formatPrice } from '../../utils/format.js';
import { isOnSale } from '../../utils/pricing.js';

// One form for both pages:
//   /admin/products/new       → create (POST /api/products)
//   /admin/products/:id/edit  → edit   (PUT /api/products/:id)

// Size buttons depend on the kind of product (same sizes as the seed script)
const SIZE_OPTIONS = {
  clothing: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  shoes: ['39', '40', '41', '42', '43', '44'],
  bags: ['One size'],
};

// Ready-made colours (the design palette); the admin can also add their own
const PRESET_COLORS = [
  { name: 'Black', hex: '#1D1B19' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Sand', hex: '#D9C3A5' },
  { name: 'Grey', hex: '#9A958F' },
  { name: 'Navy', hex: '#2B3445' },
  { name: 'Olive', hex: '#6B6B4E' },
];

// Starting values for a new product
const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'mens-shirts',
  collection: 'Men',
  price: '',
  salePrice: '',
  stock: '',
  sku: '',
  sizes: SIZE_OPTIONS.clothing,
  colors: [],
  images: [],
  isActive: true,
  isFeatured: false,
};

// Product from the API → form values (numbers become text for the inputs)
const toForm = (p) => ({
  title: p.title,
  description: p.description,
  category: p.category,
  collection: p.collection,
  price: String(p.price),
  salePrice: p.salePrice != null ? String(p.salePrice) : '',
  stock: String(p.stock),
  sku: p.sku,
  sizes: p.sizes || [],
  colors: p.colors || [],
  images: p.images?.length ? p.images : p.thumbnail ? [p.thumbnail] : [],
  isActive: p.isActive,
  isFeatured: p.isFeatured,
});

const isNumber = (text) => text.trim() !== '' && !Number.isNaN(Number(text));

// Check the form before sending it. Returns { field: message } (empty = OK).
// The server checks again (Mongoose validation), this just gives faster feedback.
const validate = (form) => {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Enter a product name';
  if (!form.description.trim()) errors.description = 'Enter a description';

  if (!isNumber(form.price) || Number(form.price) <= 0) errors.price = 'Enter a price above 0';
  if (form.salePrice.trim() !== '') {
    if (!isNumber(form.salePrice) || Number(form.salePrice) <= 0) errors.salePrice = 'Enter a number above 0';
    else if (isNumber(form.price) && Number(form.salePrice) >= Number(form.price))
      errors.salePrice = 'Must be lower than the price';
  }
  if (!/^\d+$/.test(form.stock.trim())) errors.stock = 'Enter a whole number (0 or more)';
  if (!form.sku.trim()) errors.sku = 'Enter a SKU';

  if (form.sizes.length === 0) errors.sizes = 'Pick at least one size';
  if (form.images.length === 0) errors.images = 'Add at least one image URL';
  return errors;
};

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  // true right after saving (button shows "SAVED ✓"); a new product arrives
  // here from the create page with state.saved = true
  const [saved, setSaved] = useState(Boolean(location.state?.saved));
  const [apiError, setApiError] = useState('');

  // Image URL being typed, and the "add colour" panel
  const [imageUrl, setImageUrl] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customColor, setCustomColor] = useState({ name: '', hex: '#B08D57' });

  // Delete dialog (edit mode only)
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Edit mode: load the product (admins also get hidden products)
  useEffect(() => {
    if (!isEdit) {
      setForm(EMPTY_FORM);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => setForm(toForm(res.data)))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // Change one field; any change means "not saved yet"
  const update = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
    setSaved(false);
  };

  const handleCategoryChange = (category) => {
    const group = getCategoryGroup(category);
    setForm((f) => ({
      ...f,
      category,
      // the DummyJSON rule: mens-* is Men, everything else Women
      collection: category.startsWith('mens-') ? 'Men' : 'Women',
      // shoes and clothes use different sizes: switch to the new kind's sizes
      sizes: group === getCategoryGroup(f.category) ? f.sizes : SIZE_OPTIONS[group],
    }));
    setErrors((e) => ({ ...e, sizes: undefined }));
    setSaved(false);
  };

  const toggleSize = (size) => {
    const sizes = form.sizes.includes(size) ? form.sizes.filter((s) => s !== size) : [...form.sizes, size];
    update('sizes', sizes);
  };

  const addColor = (color) => {
    const name = color.name.trim();
    if (!name || form.colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) return;
    update('colors', [...form.colors, { name, hex: color.hex.toUpperCase() }]);
    setCustomColor({ name: '', hex: '#B08D57' });
    setShowColorPicker(false);
  };

  const removeColor = (name) => update('colors', form.colors.filter((c) => c.name !== name));

  const addImage = () => {
    const url = imageUrl.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) {
      setErrors((e) => ({ ...e, images: 'Enter an image URL starting with http:// or https://' }));
      return;
    }
    if (!form.images.includes(url)) update('images', [...form.images, url]);
    setImageUrl('');
  };

  // The first image is the main one (thumbnail). Clicking another moves it first.
  const makeMainImage = (url) => update('images', [url, ...form.images.filter((i) => i !== url)]);
  const removeImage = (url) => update('images', form.images.filter((i) => i !== url));

  const handleSave = async () => {
    const found = validate(form);
    setErrors(found);
    setApiError('');
    if (Object.keys(found).length > 0) return;

    // Send numbers as numbers; an empty sale price means "not on sale"
    const body = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      salePrice: form.salePrice.trim() === '' ? null : Number(form.salePrice),
      stock: Number(form.stock),
      thumbnail: form.images[0],
    };

    setSaving(true);
    try {
      if (isEdit) {
        const res = await api.put(`/products/${id}`, body);
        setForm(toForm(res.data));
        setSaved(true);
        showToast('Product saved');
      } else {
        const res = await api.post('/products', body);
        showToast('Product created');
        // continue on the edit page of the new product, showing "SAVED ✓"
        navigate(`/admin/products/${res.data._id}/edit`, { replace: true, state: { saved: true } });
      }
    } catch (err) {
      setApiError(getErrorMessage(err, 'Could not save the product'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${id}`);
      showToast(`Product deleted: ${form.title}`);
      navigate('/admin/products');
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Could not delete the product'));
      setDeleting(false);
    }
  };

  if (loading) return <PageSpinner label="Loading product…" />;

  if (notFound) {
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="font-display text-[34px] font-semibold">Product not found</h1>
        <p className="text-[14px] text-muted">It may have been deleted.</p>
        <Link to="/admin/products" className="text-[14px] font-medium underline underline-offset-[3px]">
          Back to products
        </Link>
      </div>
    );
  }

  const sizeChoices = SIZE_OPTIONS[getCategoryGroup(form.category)];
  // sizes saved earlier that are not in the usual list are still shown
  const allSizes = [...sizeChoices, ...form.sizes.filter((s) => !sizeChoices.includes(s))];
  const unusedPresets = PRESET_COLORS.filter(
    (p) => !form.colors.some((c) => c.name.toLowerCase() === p.name.toLowerCase())
  );

  let saveLabel = isEdit ? 'SAVE CHANGES' : 'SAVE PRODUCT';
  if (saving) saveLabel = 'SAVING…';
  else if (saved) saveLabel = 'SAVED ✓';

  return (
    <>
      {/* Header: breadcrumb, title, Cancel and Save */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-[6px]">
          <span className="text-[13px] text-muted">
            <Link to="/admin/products">Products</Link> / {isEdit ? 'Edit' : 'New'}
          </span>
          <h1 className="font-display text-[34px] font-semibold">{isEdit ? 'Edit product' : 'Add product'}</h1>
        </div>
        <div className="flex gap-[10px]">
          <Link to="/admin/products" className="btn-admin-outline h-11 px-[18px] text-[14px] font-medium">
            Cancel
          </Link>
          <button type="button" onClick={handleSave} disabled={saving} className="btn-admin-dark h-11 px-5">
            {saveLabel}
          </button>
        </div>
      </div>

      {apiError && (
        <div role="alert" className="rounded-md border border-[#E2BDB6] bg-[#F6E1DE] px-4 py-3 text-[14px] text-danger">
          {apiError}
        </div>
      )}
      {Object.values(errors).some(Boolean) && !apiError && (
        <div role="alert" className="rounded-md border border-[#E2BDB6] bg-[#F6E1DE] px-4 py-3 text-[14px] text-danger">
          Please fix the highlighted fields.
        </div>
      )}

      <div className="flex flex-wrap items-start gap-6">
        <form
          className="flex min-w-0 flex-[999_1_520px] flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          noValidate
        >
          <Section title="Basic information">
            <Field id="pn" label="Product name" error={errors.title}>
              <input
                id="pn"
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                className={inputClass(errors.title)}
              />
            </Field>
            <Field id="pd" label="Description" error={errors.description}>
              <textarea
                id="pd"
                rows={3}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className={`resize-y rounded-md border px-[14px] py-3 text-[14.5px] leading-[1.55] outline-none focus:border-ink ${
                  errors.description ? 'border-danger' : 'border-line-strong'
                }`}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field id="pc" label="Category">
                <select
                  id="pc"
                  value={form.category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="admin-input !px-[10px] !text-[14.5px]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="pg" label="Collection">
                <select
                  id="pg"
                  value={form.collection}
                  onChange={(e) => update('collection', e.target.value)}
                  className="admin-input !px-[10px] !text-[14.5px]"
                >
                  <option>Men</option>
                  <option>Women</option>
                  <option>Unisex</option>
                </select>
              </Field>
            </div>
          </Section>

          <Section title="Pricing & inventory">
            <div className="grid grid-cols-4 gap-4">
              <Field id="pp" label="Price ($)" error={errors.price}>
                <input
                  id="pp"
                  inputMode="decimal"
                  value={form.price}
                  onChange={(e) => update('price', e.target.value)}
                  className={inputClass(errors.price)}
                />
              </Field>
              <Field id="ps" label="Sale price ($)" error={errors.salePrice}>
                <input
                  id="ps"
                  inputMode="decimal"
                  placeholder="Optional"
                  value={form.salePrice}
                  onChange={(e) => update('salePrice', e.target.value)}
                  className={inputClass(errors.salePrice)}
                />
              </Field>
              <Field id="pq" label="Stock" error={errors.stock}>
                <input
                  id="pq"
                  inputMode="numeric"
                  value={form.stock}
                  onChange={(e) => update('stock', e.target.value)}
                  className={inputClass(errors.stock)}
                />
              </Field>
              <Field id="pk" label="SKU" error={errors.sku}>
                <input
                  id="pk"
                  placeholder="VX-2001"
                  value={form.sku}
                  onChange={(e) => update('sku', e.target.value.toUpperCase())}
                  className={inputClass(errors.sku)}
                />
              </Field>
            </div>
          </Section>

          <Section title="Variants">
            <div className="flex flex-col gap-[10px]">
              <span className="text-[13.5px] font-medium">Sizes</span>
              <div className="flex flex-wrap gap-2">
                {allSizes.map((size) => {
                  const on = form.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleSize(size)}
                      className={`h-10 min-w-[52px] rounded-md px-3 text-[13.5px] ${
                        on ? 'border-[1.5px] border-ink bg-ink text-white' : 'border border-line-strong bg-white hover:border-ink'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {errors.sizes && <span className="text-[13px] text-danger">{errors.sizes}</span>}
            </div>

            <div className="flex flex-col gap-[10px]">
              <span className="text-[13.5px] font-medium">Colours</span>
              <div className="flex flex-wrap gap-2">
                {form.colors.map((color) => (
                  <span
                    key={color.name}
                    className="flex h-[38px] items-center gap-2 rounded-full border border-line-strong pl-3 pr-1 text-[13.5px]"
                  >
                    <span className="h-4 w-4 rounded-full border border-[#CFC6B8]" style={{ background: color.hex }} />
                    {color.name}
                    <button
                      type="button"
                      aria-label={`Remove ${color.name}`}
                      onClick={() => removeColor(color.name)}
                      className="flex h-6 w-6 items-center justify-center text-muted hover:text-ink"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  aria-expanded={showColorPicker}
                  onClick={() => setShowColorPicker((v) => !v)}
                  className="h-[38px] rounded-full border border-dashed border-[#B5AB9E] px-[14px] text-[13.5px] hover:border-ink"
                >
                  + Add colour
                </button>
              </div>

              {/* Panel to pick a ready-made colour or make a new one */}
              {showColorPicker && (
                <div className="flex flex-col gap-3 rounded-md border border-line-admin bg-page p-4">
                  {unusedPresets.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {unusedPresets.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => addColor(preset)}
                          className="flex h-[34px] items-center gap-2 rounded-full border border-line-strong bg-white px-3 text-[13px] hover:border-ink"
                        >
                          <span className="h-4 w-4 rounded-full border border-[#CFC6B8]" style={{ background: preset.hex }} />
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <label htmlFor="color-hex" className="sr-only">
                      Colour
                    </label>
                    <input
                      id="color-hex"
                      type="color"
                      value={customColor.hex}
                      onChange={(e) => setCustomColor((c) => ({ ...c, hex: e.target.value }))}
                      className="h-[38px] w-[46px] cursor-pointer rounded-md border border-line-strong bg-white p-1"
                    />
                    <label htmlFor="color-name" className="sr-only">
                      Colour name
                    </label>
                    <input
                      id="color-name"
                      placeholder="Colour name, e.g. Burgundy"
                      value={customColor.name}
                      onChange={(e) => setCustomColor((c) => ({ ...c, name: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addColor(customColor);
                        }
                      }}
                      className="h-[38px] w-[240px] rounded-md border border-line-strong bg-white px-3 text-[14px] outline-none focus:border-ink"
                    />
                    <button
                      type="button"
                      onClick={() => addColor(customColor)}
                      disabled={!customColor.name.trim()}
                      className="btn-admin-outline h-[38px] px-4 text-[13.5px] font-medium"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Section>

          <Section title="Images">
            <Field id="pi" label="Image URL (from the products API)" error={errors.images}>
              <input
                id="pi"
                placeholder="https://dummyjson.com/image/400x500"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setErrors((er) => ({ ...er, images: undefined }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addImage();
                  }
                }}
                className={`${inputClass(errors.images)} !text-[14px] text-body`}
              />
            </Field>
            <div className="flex flex-wrap gap-3">
              {form.images.map((url, index) => (
                <div key={url} className="relative">
                  <button
                    type="button"
                    onClick={() => makeMainImage(url)}
                    title={index === 0 ? 'Main image' : 'Make this the main image'}
                    aria-label={index === 0 ? 'Main image' : `Make image ${index + 1} the main image`}
                    className={`flex h-[100px] w-[84px] items-center justify-center overflow-hidden rounded-md bg-card ${
                      index === 0 ? 'border-[1.5px] border-ink' : 'border-[1.5px] border-transparent hover:border-line-strong'
                    }`}
                  >
                    <img src={url} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-line-strong bg-white text-muted hover:text-ink"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
              {/* Adds the URL typed above (no file upload in this demo) */}
              <button
                type="button"
                onClick={addImage}
                className="flex h-[100px] min-w-[200px] flex-1 flex-col items-center justify-center gap-[6px] rounded-md border-[1.5px] border-dashed border-[#B5AB9E] bg-page text-[14px] text-body hover:border-ink"
              >
                <ImagePlus size={20} strokeWidth={1.6} aria-hidden="true" />
                Add image from URL
              </button>
            </div>
          </Section>
        </form>

        <aside className="flex flex-[1_1_300px] flex-col gap-5">
          <Section title="Status" gap="gap-[14px]">
            <Switch label="Visible in store" checked={form.isActive} onChange={(v) => update('isActive', v)} />
            <Switch label="Featured on home" checked={form.isFeatured} onChange={(v) => update('isFeatured', v)} />
          </Section>

          <StorePreview form={form} />

          {isEdit && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="h-[46px] rounded-md border border-[#E2BDB6] bg-white text-[14px] font-medium text-danger hover:bg-[#F6E1DE]"
            >
              Delete this product
            </button>
          )}
        </aside>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title={`Delete “${form.title}”?`}
          message="This removes the product from MongoDB and the storefront. This can't be undone."
          confirmLabel="Delete product"
          onConfirm={handleDelete}
          onCancel={() => {
            setConfirmDelete(false);
            setDeleteError('');
          }}
          busy={deleting}
          error={deleteError}
        />
      )}
    </>
  );
}

const inputClass = (error) => `admin-input ${error ? '!border-danger' : ''}`;

// White box with a heading (one per group of fields)
function Section({ title, children, gap = 'gap-4' }) {
  return (
    <section className={`admin-card flex flex-col p-6 ${gap}`}>
      <h2 className="text-[16px] font-semibold">{title}</h2>
      {children}
    </section>
  );
}

// Label + input + error message
function Field({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-[7px]">
      <label htmlFor={id} className="text-[13.5px] font-medium">
        {label}
      </label>
      {children}
      {error && <span className="text-[13px] text-danger">{error}</span>}
    </div>
  );
}

// On/off switch (green when on)
function Switch({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between text-[14.5px]">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-[26px] w-[46px] rounded-full transition-colors ${checked ? 'bg-success' : 'bg-line-strong'}`}
      >
        <span
          className={`absolute top-[3px] h-5 w-5 rounded-full bg-white transition-all ${checked ? 'left-[23px]' : 'left-[3px]'}`}
        />
      </button>
    </div>
  );
}

// Live preview of the product card; updates on every key press
function StorePreview({ form }) {
  // turn the typed text into numbers so the normal price rules can be used
  const preview = {
    price: Number(form.price) || 0,
    salePrice: form.salePrice.trim() === '' ? null : Number(form.salePrice),
    category: form.category,
    collection: form.collection,
  };
  const onSale = isOnSale(preview) && preview.salePrice > 0;

  return (
    <Section title="Store preview" gap="gap-[14px]">
      <div className="relative flex aspect-[4/5] items-center justify-center bg-card">
        {onSale && (
          <span className="absolute left-3 top-3 bg-sale px-[9px] py-[5px] text-[11px] font-semibold tracking-[.1em] text-white">
            SALE
          </span>
        )}
        {form.images[0] ? (
          <img src={form.images[0]} alt="" className="h-full w-full object-contain p-6 mix-blend-multiply" />
        ) : (
          <span className="text-[13px] text-muted">No image yet</span>
        )}
      </div>
      <span className="text-[12px] tracking-[.06em] text-muted">{getCardLabel(preview)}</span>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[16px] font-medium">{form.title || 'Product name'}</span>
        <span className="whitespace-nowrap text-[16px] font-semibold">
          {onSale && <s className="mr-[6px] font-normal text-strike">{formatPrice(preview.price)}</s>}
          <span className={onSale ? 'text-sale' : ''}>{formatPrice(onSale ? preview.salePrice : preview.price)}</span>
        </span>
      </div>
    </Section>
  );
}
