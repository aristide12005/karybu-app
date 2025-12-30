import React, { useState, useEffect, useRef } from 'react';
import { Property, PropertyType } from '../types';
import { X, Loader2, Plus, Trash, Video, Image as ImageIcon, Home, Building2, Building, Box, CheckCircle, Folder, ArrowRight, ArrowLeft, MapPin, Camera, ChevronsUpDown, Upload, AlertCircle, Sparkles, MoveRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CURRENCIES, CurrencyCode, convertToUSD } from '../services/currencyService';
import { supabase } from '../lib/supabaseClient';
import { useToast } from './ui/Toast';

interface AddListingModalProps {
    onClose: () => void;
    onSubmit: (property: Property) => void;
    initialData?: Property | null;
}

const PROPERTY_TYPES: { type: PropertyType; icon: any; label: string; desc: string }[] = [
    { type: 'Apartment', icon: Building2, label: "Apartment", desc: "A flat in a multi-unit building" },
    { type: 'House', icon: Home, label: "House", desc: "Standalone residential property" },
    { type: 'Studio', icon: Box, label: "Studio", desc: "Open-plan compact living space" },
    { type: 'Condo', icon: Building, label: "Condo", desc: "Individually owned unit" },
];

const AMENITIES_LIST = ["Gym", "Pool", "Parking", "WiFi", "AC", "Security", "Balcony", "Garden", "Elevator", "Pets Allowed"];

const DAKAR_NEIGHBORHOODS = [
    'Almadies', 'Ngor', 'Ouakam', 'Mermoz', 'Sacré-Cœur', 'Liberté 6',
    'Point E', 'Fann', 'Plateau', 'Yoff', 'Mamelles', 'Hann Maristes',
    'Parcelles Assainies', 'Guédiawaye', 'Pikine', 'Rufisque',
    'Keur Massar', 'Diamniadio', 'Somone', 'Saly', 'Mbour'
].sort();

const STEP_TITLES = ['Property Type', 'Location & Cost', 'Details', 'Media', 'Review'];

export const AddListingModal: React.FC<AddListingModalProps> = ({ onClose, onSubmit, initialData }) => {
    const { showToast } = useToast();
    const [step, setStep] = useState(0);
    const [uploading, setUploading] = useState(false);

    // Media State
    const [videoFile, setVideoFile] = useState<File | null>(null);
    interface PhotoGroup {
        id: string;
        name: string;
        images: (string | File)[];
    }
    const [photoGroups, setPhotoGroups] = useState<PhotoGroup[]>([
        { id: 'living', name: 'Living Room', images: [] },
        { id: 'kitchen', name: 'Kitchen', images: [] },
        { id: 'bedroom', name: 'Bedroom', images: [] },
        { id: 'bath', name: 'Bathroom', images: [] },
        { id: 'exterior', name: 'Exterior', images: [] }
    ]);
    const [newGroupName, setNewGroupName] = useState('');
    const [isAddingGroup, setIsAddingGroup] = useState(false);

    // Form State
    const [listingCurrency, setListingCurrency] = useState<CurrencyCode>('XOF');
    const [displayPrice, setDisplayPrice] = useState('');
    const [formData, setFormData] = useState<Partial<Property>>({
        title: '', price: 0, address: '', city: 'Dakar', type: 'Apartment',
        bedrooms: 1, bathrooms: 1, sqft: 50, description: '',
        amenities: [], programsAccepted: [], accessibilityFeatures: [],
        images: [], videoUrl: '', virtualTourUrl: '', floorPlanUrl: '',
        availabilityDate: new Date().toISOString().split('T')[0],
        badge: '',
        // Senegal Specific Defaults
        neighborhood: '',
        depositMonths: 2,
        advanceMonths: 1,
        agencyFeePercentage: 0,
        isFurnished: false,
        hasGenerator: false,
        waterMeterType: 'Woyofal'
    });

    // Camera State
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [activeCameraGroupId, setActiveCameraGroupId] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

    // Initial Data Hydration
    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
            if (initialData.price) {
                setDisplayPrice(initialData.price.toString());
            }

            // Rehydrate Groups
            const captions = initialData.imageCaptions || {};
            const allImages = initialData.images || [];
            const groupsMap = new Map<string, string[]>();
            const unassigned: string[] = [];

            allImages.forEach(img => {
                const name = captions[img];
                if (name) {
                    if (!groupsMap.has(name)) groupsMap.set(name, []);
                    groupsMap.get(name)?.push(img);
                } else {
                    unassigned.push(img);
                }
            });

            const newGroups: PhotoGroup[] = [];
            groupsMap.forEach((imgs, name) => {
                newGroups.push({ id: name + Math.random(), name, images: imgs });
            });

            if (unassigned.length > 0) {
                const general = newGroups.find(g => g.name === 'General');
                if (general) general.images.push(...unassigned);
                else newGroups.push({ id: 'general', name: 'General', images: unassigned });
            }

            // Merge with defaults
            const loadedNames = new Set(newGroups.map(g => g.name));
            const defaults = [
                { id: 'living', name: 'Living Room', images: [] },
                { id: 'kitchen', name: 'Kitchen', images: [] },
                { id: 'bedroom', name: 'Bedroom', images: [] },
                { id: 'bath', name: 'Bathroom', images: [] },
                { id: 'exterior', name: 'Exterior', images: [] }
            ];
            defaults.forEach(d => {
                if (!loadedNames.has(d.name)) newGroups.push(d);
            });
            setPhotoGroups(newGroups);
        }
    }, [initialData]);

    // --- Helpers ---
    const handleAddGroup = () => {
        if (!newGroupName.trim()) return;
        setPhotoGroups([...photoGroups, { id: Date.now().toString(), name: newGroupName, images: [] }]);
        setNewGroupName('');
        setIsAddingGroup(false);
    };

    const handleGroupImageSelect = (e: React.ChangeEvent<HTMLInputElement>, groupId: string) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setPhotoGroups(prev => prev.map(g => {
                if (g.id === groupId) {
                    return { ...g, images: [...g.images, ...files] };
                }
                return g;
            }));
        }
    };

    const removeImageFromGroup = (groupId: string, imgIndex: number) => {
        setPhotoGroups(prev => prev.map(g => {
            if (g.id === groupId) {
                return { ...g, images: g.images.filter((_, i) => i !== imgIndex) };
            }
            return g;
        }));
    };

    const deleteGroup = (groupId: string) => {
        if (window.confirm('Delete this folder and all its photos?')) {
            setPhotoGroups(prev => prev.filter(g => g.id !== groupId));
        }
    };

    const startCamera = async (groupId: string) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setCameraStream(stream);
            setActiveCameraGroupId(groupId);
            setIsCameraOpen(true);
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.play();
                }
            }, 100);
        } catch (err) {
            console.error("Error accessing camera:", err);
            showToast("Could not access camera. Please ensure you have granted camera permissions.", 'error');
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        setIsCameraOpen(false);
        setActiveCameraGroupId(null);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current && activeCameraGroupId) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');
            if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                canvas.toBlob((blob) => {
                    if (blob) {
                        const file = new File([blob], `photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
                        setPhotoGroups(prev => prev.map(g => {
                            if (g.id === activeCameraGroupId) {
                                return { ...g, images: [...g.images, file] };
                            }
                            return g;
                        }));
                    }
                    stopCamera();
                }, 'image/jpeg', 0.85);
            }
        }
    };

    const uploadFile = async (file: File, bucket: 'property-images' | 'property-videos') => {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { error } = await supabase.storage.from(bucket).upload(fileName, file);
        if (error) throw error;
        const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
        return data.publicUrl;
    };

    const handleSubmit = async () => {
        setUploading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                showToast("Please login to list a property.", 'error');
                return;
            }

            const finalImages: string[] = [];
            const finalCaptions: Record<string, string> = {};

            for (const group of photoGroups) {
                for (const img of group.images) {
                    let url: string;
                    if (typeof img === 'string') {
                        url = img;
                    } else {
                        url = await uploadFile(img as File, 'property-images');
                    }
                    finalImages.push(url);
                    finalCaptions[url] = group.name;
                }
            }

            // Fallback if no images
            if (finalImages.length === 0) {
                finalImages.push('https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80');
            }

            let uploadedVideoUrl = initialData?.videoUrl || '';
            if (videoFile) uploadedVideoUrl = await uploadFile(videoFile, 'property-videos');
            else if (formData.videoUrl === '') uploadedVideoUrl = '';

            const propertyData: any = {
                owner_id: user.id,
                title: formData.title || 'New Listing',
                description: formData.description,
                price: formData.price,
                address: formData.address,
                city: formData.city,
                type: formData.type,
                bedrooms: formData.bedrooms,
                bathrooms: formData.bathrooms,
                sqft: formData.sqft,
                amenities: formData.amenities,
                images: finalImages,
                video_url: uploadedVideoUrl || formData.videoUrl,
                floor_plan_url: formData.floorPlanUrl,
                virtual_tour_url: formData.virtualTourUrl,
                image_captions: finalCaptions,
                badge: formData.badge,
                accessibility_features: formData.accessibilityFeatures,
                availability_date: formData.availabilityDate,
                neighborhood: formData.neighborhood,
                deposit_months: formData.depositMonths,
                advance_months: formData.advanceMonths,
                agency_fee_percentage: formData.agencyFeePercentage,
                is_furnished: formData.isFurnished,
                has_generator: formData.hasGenerator,
                water_meter_type: formData.waterMeterType,
                is_verified: initialData?.isVerified || false,
            };

            let resultData;
            if (initialData?.id) {
                const { data, error } = await supabase.from('properties').update(propertyData).eq('id', initialData.id).select().single();
                if (error) throw error;
                resultData = data;
                showToast('Property updated successfully!', 'success');
            } else {
                const { data, error } = await supabase.from('properties').insert(propertyData).select().single();
                if (error) throw error;
                resultData = data;
                showToast('Property listed successfully!', 'success');
            }

            onSubmit({
                ...formData as Property,
                id: resultData.id,
                ownerId: user.id,
                images: finalImages,
                videoUrl: uploadedVideoUrl,
                imageCaptions: finalCaptions
            });
            onClose();

        } catch (error: any) {
            console.error('Submission Error:', error);
            showToast(`Failed to save: ${error?.message || "Unknown error"}`, 'error');
        } finally {
            setUploading(false);
        }
    };

    const toggleAmenity = (amenity: string) => {
        const current = formData.amenities || [];
        if (current.includes(amenity)) {
            setFormData({ ...formData, amenities: current.filter(a => a !== amenity) });
        } else {
            setFormData({ ...formData, amenities: [...current, amenity] });
        }
    };

    const nextStep = () => setStep(s => Math.min(STEP_TITLES.length - 1, s + 1));
    const prevStep = () => setStep(s => Math.max(0, s - 1));

    // --- Steps Rendering ---
    const renderStepContent = () => {
        switch (step) {
            case 0: // Type
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">What kind of place is it?</h2>
                            <p className="text-gray-500">Select the category that best describes your property.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {PROPERTY_TYPES.map((t) => (
                                <button key={t.type} type="button" onClick={() => setFormData({ ...formData, type: t.type })}
                                    className={`p-6 rounded-3xl border-2 text-left transition-all hover:scale-[1.02] active:scale-[0.98] outline-none ${formData.type === t.type ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600' : 'border-gray-100 hover:border-primary-300'}`}>
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${formData.type === t.type ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'bg-gray-100 text-gray-600'}`}>
                                        <t.icon className="w-6 h-6" />
                                    </div>
                                    <h3 className={`font-bold text-lg mb-1 ${formData.type === t.type ? 'text-primary-900' : 'text-gray-900'}`}>{t.label}</h3>
                                    <p className="text-xs text-gray-500">{t.desc}</p>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                );
            case 1: // Location & Finance
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                        <div className="text-center">
                            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Location & Financials</h2>
                            <p className="text-gray-500">Where is it and how much does it cost?</p>
                        </div>
                        <div className="space-y-5 max-w-lg mx-auto">
                            <div className="relative">
                                <label className="absolute left-4 top-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Title</label>
                                <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-4 pt-7 pb-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none font-medium bg-gray-50/50 focus:bg-white transition-all" placeholder="e.g. Modern Apt in Almadies" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 ml-2">Neighborhood</label>
                                    <select value={formData.neighborhood} onChange={e => setFormData({ ...formData, neighborhood: e.target.value })}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none bg-white">
                                        <option value="">Select...</option>
                                        {DAKAR_NEIGHBORHOODS.map(n => (<option key={n} value={n}>{n}</option>))}
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 ml-2">Address</label>
                                    <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. Near Auchan" />
                                </div>
                            </div>
                            <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Monthly Rent</label>
                                <div className="flex gap-2">
                                    <div className="relative w-28">
                                        <select value={listingCurrency} onChange={(e) => {
                                            const newCurrency = e.target.value as CurrencyCode;
                                            setListingCurrency(newCurrency);
                                            if (displayPrice) { setFormData(prev => ({ ...prev, price: convertToUSD(Number(displayPrice), newCurrency) })); }
                                        }}
                                            className="w-full h-full pl-3 pr-8 py-3 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-700 outline-none appearance-none"
                                        >
                                            {Object.keys(CURRENCIES).map((code) => (<option key={code} value={code}>{code}</option>))}
                                        </select>
                                        <ChevronsUpDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>
                                    <input type="number" value={displayPrice} onChange={(e) => {
                                        const val = e.target.value;
                                        setDisplayPrice(val);
                                        setFormData({ ...formData, price: convertToUSD(Number(val), listingCurrency) });
                                    }}
                                        className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-lg" placeholder="0" />
                                </div>
                                {displayPrice && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <div className="flex justify-between items-center mb-4">
                                            <h4 className="text-xs font-bold text-gray-500 flex items-center gap-1"><Sparkles className="w-3 h-3 text-amber-500" /> Move-in Cost</h4>
                                            <span className="font-bold text-emerald-600">
                                                {((Number(displayPrice) * (1 + (formData.depositMonths || 0) + (formData.advanceMonths || 0))) + (Number(displayPrice) * ((formData.agencyFeePercentage || 0) / 100))).toLocaleString()} {listingCurrency}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[{ l: 'Deposit (Mo)', v: formData.depositMonths, f: 'depositMonths', m: 6 }, { l: 'Advance (Mo)', v: formData.advanceMonths, f: 'advanceMonths', m: 12 }, { l: 'Agency (%)', v: formData.agencyFeePercentage, f: 'agencyFeePercentage', m: 100 }].map((f, i) => (
                                                <div key={i}>
                                                    <label className="block text-[10px] text-gray-400 mb-1">{f.l}</label>
                                                    <input type="number" value={f.v} onChange={e => setFormData({ ...formData, [f.f]: Number(e.target.value) })}
                                                        className="w-full p-2 rounded-lg bg-gray-50 border border-gray-200 text-center font-bold text-sm" min="0" max={f.m} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                );
            case 2: // features
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Key Features</h2>
                            <p className="text-gray-500">What makes your place special?</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: 'Furnished', icon: Home, val: formData.isFurnished, toggle: () => setFormData(p => ({ ...p, isFurnished: !p.isFurnished })) },
                                { label: 'Generator', icon: Box, val: formData.hasGenerator, toggle: () => setFormData(p => ({ ...p, hasGenerator: !p.hasGenerator })) }
                            ].map((item, i) => (
                                <button key={i} type="button" onClick={item.toggle} className={`p-4 rounded-2xl border transition-all flex items-center gap-3 ${item.val ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.val ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'}`}><item.icon className="w-5 h-5" /></div>
                                    <div className="text-left"><h4 className="font-bold text-sm">{item.label}</h4><p className="text-[10px] text-gray-500">{item.val ? 'Yes' : 'No'}</p></div>
                                </button>
                            ))}
                        </div>
                        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center justify-around">
                            {[{ label: 'Bedrooms', key: 'bedrooms' as const }, { label: 'Bathrooms', key: 'bathrooms' as const }].map(item => (
                                <div key={item.key} className="flex flex-col items-center gap-2">
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{item.label}</span>
                                    <div className="flex items-center gap-4 bg-gray-50 rounded-full p-1 border border-gray-200">
                                        <button type="button" onClick={() => setFormData(p => ({ ...p, [item.key]: Math.max(0, (p[item.key] as number) - 1) }))} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-gray-100 font-bold">-</button>
                                        <span className="w-4 text-center font-bold text-lg">{formData[item.key]}</span>
                                        <button type="button" onClick={() => setFormData(p => ({ ...p, [item.key]: (p[item.key] as number) + 1 }))} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-gray-100 font-bold">+</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-900 mb-3">Amenities</label>
                            <div className="flex flex-wrap gap-2">
                                {AMENITIES_LIST.map(amenity => (
                                    <button key={amenity} type="button" onClick={() => toggleAmenity(amenity)}
                                        className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${formData.amenities?.includes(amenity) ? 'bg-gray-900 text-white shadow-lg shadow-gray-500/20' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                                        {amenity}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                );
            case 3: // Media
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        <div className="text-center mb-2">
                            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Visual Tour</h2>
                            <p className="text-gray-500">Add photos so tenants fall in love.</p>
                        </div>
                        {photoGroups.map(group => (
                            <div key={group.id} className="bg-white border border-gray-200 rounded-3xl p-5 shadow-sm">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-gray-800 flex items-center gap-2"><Folder className="w-4 h-4 text-primary-500" /> {group.name}</h3>
                                    <button type="button" onClick={() => deleteGroup(group.id)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash className="w-4 h-4" /></button>
                                </div>
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                    {group.images.map((img, i) => (
                                        <div key={i} className="relative aspect-square rounded-2xl overflow-hidden group/img bg-gray-50">
                                            <img src={typeof img === 'string' ? img : URL.createObjectURL(img as File)} className="w-full h-full object-cover" alt="preview" />
                                            <button onClick={() => removeImageFromGroup(group.id, i)} className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
                                        </div>
                                    ))}
                                    <div className="relative aspect-square rounded-2xl border-2 border-dashed border-gray-200 hover:border-primary-500 hover:bg-primary-50/50 transition-colors flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-primary-600">
                                        <input type="file" multiple accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => handleGroupImageSelect(e, group.id)} />
                                        <Plus className="w-6 h-6 mb-1" /><span className="text-[10px] font-bold">Add</span>
                                    </div>
                                    <button type="button" onClick={() => startCamera(group.id)} className="relative aspect-square rounded-2xl border-2 border-dashed border-gray-200 hover:border-gray-800 hover:bg-gray-50 transition-colors flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-gray-800">
                                        <Camera className="w-6 h-6 mb-1" /><span className="text-[10px] font-bold">Cam</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Exterior'].map(room => (
                                <button key={room} type="button" onClick={() => setPhotoGroups([...photoGroups, { id: Date.now().toString(), name: room, images: [] }])}
                                    className="px-4 py-2 rounded-full border border-gray-200 text-sm font-bold hover:bg-gray-900 hover:text-white transition-colors whitespace-nowrap">
                                    + {room}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                );
            case 4: // Review
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 text-center">
                        <div className="mb-8">
                            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Ready to Launch?</h2>
                            <p className="text-gray-500">Review your listing before publishing.</p>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xl max-w-sm mx-auto transform rotate-1 hover:rotate-0 transition-transform duration-500">
                            <div className="aspect-video bg-gray-100 rounded-2xl mb-4 overflow-hidden relative">
                                {photoGroups.flatMap(g => g.images)[0] ? (
                                    <img src={typeof photoGroups.flatMap(g => g.images)[0] === 'string' ? photoGroups.flatMap(g => g.images)[0] as string : URL.createObjectURL(photoGroups.flatMap(g => g.images)[0] as File)} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-300"><ImageIcon className="w-12 h-12" /></div>
                                )}
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-emerald-700">Verified</div>
                            </div>
                            <h3 className="font-bold text-xl text-gray-900 mb-1">{formData.title}</h3>
                            <p className="text-primary-600 font-bold text-lg mb-4">{CURRENCIES[listingCurrency].symbol}{Number(displayPrice).toLocaleString()}<span className="text-sm text-gray-400 font-normal">/mo</span></p>
                            <div className="flex justify-between text-sm text-gray-500 px-2 pb-2">
                                <span>{formData.bedrooms} Beds</span><span>{formData.bathrooms} Baths</span><span>{formData.sqft} m²</span>
                            </div>
                        </div>
                        <div className="max-w-md mx-auto text-left">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Final Description</label>
                            <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]" placeholder="Tell tenants what they will love..." />
                        </div>
                    </motion.div>
                );
            default: return null;
        }
    }

    return (
        <AnimatePresence>
            {/* Camera Overlay */}
            {isCameraOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center">
                    <div className="relative w-full max-w-md bg-black rounded-3xl overflow-hidden aspect-[9/16] shadow-2xl">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                        <canvas ref={canvasRef} className="hidden" />
                        <button onClick={stopCamera} className="absolute top-6 right-6 p-2 bg-black/40 text-white rounded-full backdrop-blur-md"><X className="w-6 h-6" /></button>
                        <div className="absolute bottom-10 left-0 right-0 flex justify-center">
                            <button onClick={capturePhoto} className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-white/20 active:scale-95 transition-transform"><div className="w-16 h-16 bg-white rounded-full" /></button>
                        </div>
                    </div>
                </motion.div>
            )}

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
                <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="bg-white w-full max-w-3xl rounded-[32px] overflow-hidden shadow-2xl max-h-[90vh] flex flex-col relative"
                >
                    {/* Header */}
                    <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white z-10">
                        <div className="flex items-center gap-4">
                            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-5 h-5 text-gray-500" /></button>
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Step {step + 1} of {STEP_TITLES.length}</span>
                                <span className="text-sm font-bold text-gray-900">{STEP_TITLES[step]}</span>
                            </div>
                        </div>
                        {/* Progress Bar */}
                        <div className="flex gap-1">
                            {STEP_TITLES.map((_, i) => (
                                <div key={i} className={`h-1.5 w-8 rounded-full transition-colors ${i <= step ? 'bg-primary-600' : 'bg-gray-100'}`}></div>
                            ))}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                        {renderStepContent()}
                    </div>

                    {/* Footer */}
                    <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center">
                        {step > 0 ? (
                            <button onClick={prevStep} className="px-6 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">Back</button>
                        ) : <div></div>}

                        {step < STEP_TITLES.length - 1 ? (
                            <button onClick={nextStep} className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg shadow-gray-200">
                                Next Step <ArrowRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button onClick={handleSubmit} disabled={uploading} className="px-8 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-bold hover:brightness-110 transition-all flex items-center gap-2 shadow-lg shadow-primary-500/30">
                                {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5" /> Publish Listing</>}
                            </button>
                        )}
                    </div>

                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
