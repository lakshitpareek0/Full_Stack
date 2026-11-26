import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, AlertCircle, HelpCircle } from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';
import { ImageUpload } from '../../components/marketplace/ImageUpload';
import { ListingType, ListingCondition } from '../../types/marketplace';

export const ReportItemPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialType = (searchParams.get('type') as ListingType) || 'FOUND';

  const [type, setType] = useState<ListingType>(initialType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [condition, setCondition] = useState<ListingCondition>('GOOD');
  const [location, setLocation] = useState('');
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
      setErrorMessage('Please select a category for this report.');
      return;
    }

    setIsSubmitting(true);

    try {
      const created = await marketplaceApi.createListing({
        title,
        description,
        price: 0,
        type,
        categoryId,
        condition,
        location,
        images,
        status: 'ACTIVE',
      });

      navigate(`/marketplace/${created._id}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <button
          onClick={() => navigate('/lost-and-found')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-600 transition mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Lost &amp; Found
        </button>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Report {type === 'LOST' ? 'Lost Belonging' : 'Found Item'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {type === 'LOST'
            ? 'Broadcast details of your lost item so fellow students and campus staff can notify you.'
            : 'Report an item you found on campus grounds so the verified owner can submit an ownership claim.'}
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        {/* Type Toggle */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
            Report Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('FOUND')}
              className={`rounded-2xl border p-4 text-left transition ${
                type === 'FOUND'
                  ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-200'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold text-sm text-emerald-900">Found an Item</div>
              <p className="text-xs text-emerald-700 mt-1">I picked up an unattended item and want to return it to the owner.</p>
            </button>

            <button
              type="button"
              onClick={() => setType('LOST')}
              className={`rounded-2xl border p-4 text-left transition ${
                type === 'LOST'
                  ? 'border-amber-600 bg-amber-50/50 ring-2 ring-amber-200'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="font-bold text-sm text-amber-900">Lost a Belonging</div>
              <p className="text-xs text-amber-700 mt-1">I misplaced an item and am searching for it on campus.</p>
            </button>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Item Title *</label>
          <input
            type="text"
            required
            minLength={3}
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === 'LOST' ? 'e.g. Lost Silver MacBook Air 13 inch' : 'e.g. Found Blue Hydro Flask Bottle'}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
          />
        </div>

        {/* Category & Condition */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Category *</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
            >
              <option value="">Select item category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as ListingCondition)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
            >
              <option value="NEW">Brand New</option>
              <option value="LIKE_NEW">Like New</option>
              <option value="GOOD">Good Condition</option>
              <option value="FAIR">Fair / Worn</option>
              <option value="POOR">Damaged / Scratched</option>
            </select>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            {type === 'LOST' ? 'Location Last Seen' : 'Location Found'} *
          </label>
          <div className="relative mt-1.5">
            <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Science Library 2nd floor, Student Union cafeteria, North gym"
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Photos */}
        <ImageUpload images={images} onChange={setImages} maxImages={6} />

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Description &amp; Identifying Details *
          </label>
          <textarea
            required
            rows={5}
            minLength={10}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide accurate description, distinctive features, approximate date/time, and how the owner can safely identify or recover the item..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-900 focus:border-amber-600 focus:outline-none leading-relaxed"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white shadow-md transition disabled:opacity-50 ${
            type === 'FOUND' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'
          }`}
        >
          <HelpCircle className="h-5 w-5" />
          {isSubmitting ? 'Publishing Report...' : `Publish ${type === 'FOUND' ? 'Found' : 'Lost'} Report`}
        </button>
      </form>
    </div>
  );
};
