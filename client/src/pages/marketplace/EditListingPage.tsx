import { isLostOrFound } from '../../types/marketplace';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, ArrowLeft, IndianRupee, MapPin, AlertCircle, Loader2 } from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';
import { ImageUpload } from '../../components/marketplace/ImageUpload';
import { ListingType, ListingCondition } from '../../types/marketplace';
import { useAuth } from '../../hooks/useAuth';

export const EditListingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | string>(0);
  const [type, setType] = useState<ListingType>('SELL');
  const [categoryId, setCategoryId] = useState('');
  const [condition, setCondition] = useState<ListingCondition>('GOOD');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: marketplaceApi.getCategories,
  });

  const { data: listing, isLoading, isError } = useQuery({
    queryKey: ['listing-detail', id],
    queryFn: () => marketplaceApi.getListingById(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (listing) {
      setTitle(listing.title);
      setDescription(listing.description);
      setPrice(listing.price);
      setType(listing.type);
      setCategoryId(listing.categoryId._id);
      setCondition(listing.condition);
      setLocation(listing.location || '');
      setImages(listing.images || []);
    }
  }, [listing]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => marketplaceApi.updateListing(id!, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(['listing-detail', id], updated);
      queryClient.invalidateQueries({ queryKey: ['marketplace-listings'] });
      navigate(`/marketplace/${id}`);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to update listing.');
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />
        <h2 className="text-xl font-bold text-slate-900">Listing Not Found</h2>
        <button
          onClick={() => navigate('/marketplace')}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const isOwner = user && (user.id === listing.ownerId._id || user.role === 'ADMIN');
  if (!isOwner) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />
        <h2 className="text-xl font-bold text-slate-900">Access Denied</h2>
        <p className="text-sm text-slate-500">You do not have permission to edit this listing.</p>
        <button
          onClick={() => navigate('/marketplace')}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    updateMutation.mutate({
      title,
      description,
      price: type === 'FREE' ? 0 : Number(price),
      type,
      categoryId,
      condition,
      location,
      images,
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <button
          onClick={() => navigate(`/marketplace/${id}`)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Cancel and return to listing
        </button>
        <h1 className="text-3xl font-extrabold text-slate-900">Edit Listing</h1>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Listing Title *</label>
          <input
            type="text"
            required
            minLength={3}
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Category *</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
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
              onChange={(e) => setType(e.target.value as ListingType)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              {isLostOrFound(type) && <option value={type}>{type === 'FOUND' ? 'Found item' : 'Lost item'}</option>}
              <option value="SELL">For Sale</option>
              <option value="FREE">Free Giveaway</option>
            </select>
          </div>
        </div>

        {!isLostOrFound(type) && (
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
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Pick-up Location</label>
          <div className="relative mt-1.5">
            <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        <ImageUpload images={images} onChange={setImages} maxImages={6} />

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Description *</label>
          <textarea
            required
            rows={5}
            minLength={10}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition disabled:opacity-50"
        >
          <Save className="h-5 w-5" />
          {updateMutation.isPending ? 'Saving Changes...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};
