import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle, IndianRupee, MapPin, AlertCircle, ArrowLeft } from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';
import { ImageUpload } from '../../components/marketplace/ImageUpload';
import { ListingType, ListingCondition } from '../../types/marketplace';

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | string>(0);
  const [type, setType] = useState<ListingType>('SELL');
  const [categoryId, setCategoryId] = useState('');
  const [condition, setCondition] = useState<ListingCondition>('GOOD');
  const [location, setLocation] = useState('Campus Center');
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: marketplaceApi.getCategories,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!categoryId) {
      setErrorMessage('Please select a category for your listing.');
      return;
    }

    if (type === 'SELL' && (Number(price) < 0 || isNaN(Number(price)))) {
      setErrorMessage('Please provide a valid non-negative price.');
      return;
    }

    setIsSubmitting(true);

    try {
      const created = await marketplaceApi.createListing({
        title,
        description,
        price: type === 'FREE' ? 0 : Number(price),
        type,
        categoryId,
        condition,
        location,
        images,
        status: 'ACTIVE',
      });

      navigate(`/marketplace/${created._id}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <button
          onClick={() => navigate('/marketplace')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </button>
        <h1 className="text-3xl font-extrabold text-slate-900">Create Marketplace Listing</h1>
        <p className="mt-1 text-sm text-slate-500">
          Sell or give away books, electronics, dorm essentials, and academic supplies.
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        {/* Title */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Listing Title *</label>
          <input
            type="text"
            required
            minLength={3}
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Organic Chemistry Textbook (Wade 9th Edition)"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        {/* Category & Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Category *</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Listing Type *</label>
            <select
              value={type}
              onChange={(e) => {
                const newType = e.target.value as ListingType;
                setType(newType);
                if (newType === 'FREE') setPrice(0);
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              <option value="SELL">For Sale</option>
              <option value="FREE">Free Giveaway</option>
            </select>
          </div>
        </div>

        {/* Price & Condition */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Price (INR) *</label>
            <div className="relative mt-1.5">
              <IndianRupee className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="number"
                min="0"
                step="0.01"
                disabled={type === 'FREE'}
                required={type === 'SELL'}
                value={type === 'FREE' ? 0 : price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Condition *</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as ListingCondition)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              <option value="NEW">Brand New</option>
              <option value="LIKE_NEW">Like New</option>
              <option value="GOOD">Good Condition</option>
              <option value="FAIR">Fair (Noticeable wear)</option>
              <option value="POOR">Poor (Functional only)</option>
            </select>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Pick-up Location</label>
          <div className="relative mt-1.5">
            <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Science Library, North Dorms, Student Union"
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Image Uploader */}
        <ImageUpload images={images} onChange={setImages} maxImages={6} />

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Description *</label>
          <textarea
            required
            rows={5}
            minLength={10}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the item, including exact model, edition, usage history, and any flaws..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none leading-relaxed"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition disabled:opacity-50"
        >
          <PlusCircle className="h-5 w-5" />
          {isSubmitting ? 'Publishing Listing...' : 'Publish Listing'}
        </button>
      </form>
    </div>
  );
};
