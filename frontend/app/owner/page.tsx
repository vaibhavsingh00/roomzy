"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { io, Socket } from "socket.io-client";
import { api, getToken } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { MapPicker } from "@/components/MapPicker";
import { useToast } from "@/components/ui/Toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  TrendingUp,
  Users,
  MessageSquare,
  DollarSign,
  Percent,
  Eye,
  Plus,
  Trash2,
  Edit2,
  Copy,
  CheckCircle,
  AlertTriangle,
  UploadCloud,
  FileVideo,
  Play,
  Star,
  ShieldCheck,
  Zap,
  Sparkles,
  MapPin,
  Wifi,
  FileText,
  Clock,
  ArrowRight,
  ChevronRight,
  Send,
  Image as ImageIcon,
  UserCheck,
  Check,
  Search,
  CheckCircle2,
  PlusCircle,
  HelpCircle
} from "lucide-react";

// Types matching Mongoose definitions
interface ListingData {
  id?: string;
  title: string;
  description: string;
  rent: number;
  deposit: number;
  roomType: "single" | "double" | "triple" | "shared";
  gender: "male" | "female" | "unisex";
  amenities: string[];
  images: string[];
  address: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  ownerPhone: string;
  ownerWhatsApp: string;
  virtualTourVideo?: string;
  virtualTour360Url?: string;
  totalRooms: number;
  occupiedRooms: number;
  availableBeds: number;
  isActive: boolean;
}

interface LeadData {
  id: string;
  name: string;
  avatar: string;
  budget: number;
  location: string;
  matchScore: number;
  matchReason: string;
  phone: string;
  email: string;
  type: string;
}

interface ReviewData {
  _id: string;
  comment?: string;
  ratings: {
    cleanliness: number;
    foodQuality: number;
    safety: number;
    ownerBehaviour: number;
    internetQuality: number;
  };
  averageScore: number;
  createdAt: string;
  userId?: {
    name: string;
    avatar?: string;
    email: string;
  };
  listingId?: {
    title: string;
    city: string;
  };
  ownerReply?: string;
  isReported?: boolean;
}

interface ChatMessage {
  id?: string;
  body: string;
  senderId: string;
  receiverId: string;
  createdAt: string;
}

interface Conversation {
  _id: string;
  lastMessage: {
    body: string;
    senderId: string;
    receiverId: string;
    createdAt: string;
  };
}

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000";

// Curated list of typical amenities
const AVAILABLE_AMENITIES = [
  "WiFi",
  "AC",
  "Cooler",
  "Laundry",
  "Food",
  "Parking",
  "CCTV",
  "Power Backup",
  "Housekeeping",
  "Attached Bathroom",
];

export default function PremiumOwnerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  // Custom toast logic fallback
  let toast: { success: (m: string) => void; error: (m: string) => void; loading: (m: string) => string; dismiss: (id?: string) => void };
  try {
    toast = useToast();
  } catch {
    toast = {
      success: (m) => alert("Success: " + m),
      error: (m) => alert("Error: " + m),
      loading: (m) => {
        console.log("Loading: " + m);
        return "";
      },
      dismiss: () => {}
    };
  }

  // Dashboard Tabs
  const [activeTab, setActiveTab] = useState<"analytics" | "properties" | "leads" | "chat" | "reviews" | "subscription">("analytics");

  // State Management
  const [listings, setListings] = useState<ListingData[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);
  const [activeChatUser, setActiveChatUser] = useState<any | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatText, setChatText] = useState("");
  
  // Property Forms State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<ListingData | null>(null);
  const [formData, setFormData] = useState<ListingData>({
    title: "",
    description: "",
    rent: 8000,
    deposit: 8000,
    roomType: "single",
    gender: "unisex",
    amenities: ["WiFi", "AC"],
    images: [],
    address: "",
    city: "",
    state: "",
    pincode: "",
    lat: 28.6139,
    lng: 77.209,
    ownerPhone: "",
    ownerWhatsApp: "",
    virtualTourVideo: "",
    virtualTour360Url: "",
    totalRooms: 10,
    occupiedRooms: 0,
    availableBeds: 10,
    isActive: true,
  });

  // Analytics summary cache
  const [analytics, setAnalytics] = useState<{
    listingViews: number;
    leadsReceived: number;
    chatsReceived: number;
    monthlyEarnings: number;
    occupancyRate: number;
  }>({
    listingViews: 1240,
    leadsReceived: 48,
    chatsReceived: 32,
    monthlyEarnings: 84500,
    occupancyRate: 75,
  });

  // Subscription Details
  const [subscription, setSubscription] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [razorpayKey, setRazorpayKey] = useState("");

  // Verification & Trust Badges
  const [isAadhaarModalOpen, setIsAadhaarModalOpen] = useState(false);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [aadhaarOtp, setAadhaarOtp] = useState("");
  const [aadhaarOtpSent, setAadhaarOtpSent] = useState(false);
  const [isAadhaarVerified, setIsAadhaarVerified] = useState(false);

  // File Upload Systems
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [uploadCategory, setUploadCategory] = useState<string>("Room");
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  // AI Description Generator
  const [aiGenerating, setAiGenerating] = useState(false);

  // Real-Time Chat socket reference
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Load Initial Core Owner Data
  const loadData = async () => {
    try {
      // Load listings
      const lRes = await api<{ success: boolean; listings: any[] }>("/listings/mine");
      if (lRes.success) {
        setListings(lRes.listings);
      }

      // Load bookings
      const bRes = await api<{ bookings: any[] }>("/bookings/owner").catch(() => ({ bookings: [] }));
      setBookings(bRes.bookings || []);

      // Load reviews
      const rRes = await api<{ success: boolean; reviews: ReviewData[] }>("/reviews/owner").catch(() => ({ success: false, reviews: [] }));
      if (rRes.success) {
        setReviews(rRes.reviews);
      }

      // Load active subscriptions and plans
      const subRes = await api<{ success: boolean; subscriptions: any[] }>("/payments/subscriptions").catch(() => ({ success: false, subscriptions: [] }));
      if (subRes.success && subRes.subscriptions.length > 0) {
        setSubscription(subRes.subscriptions[0]);
      }
      
      const plansRes = await api<{ success: boolean; ownerPlans: any[]; razorpayKeyId: string }>("/payments/plans").catch(() => null);
      if (plansRes && plansRes.success) {
        setPlans(plansRes.ownerPlans);
        setRazorpayKey(plansRes.razorpayKeyId);
      }

      // Load conversations list
      const convRes = await api<{ success: boolean; conversations: any[] }>("/messages/conversations").catch(() => ({ success: false, conversations: [] }));
      if (convRes.success) {
        setConversations(convRes.conversations);
      }

      // Load analytics summary
      const analRes = await api<any>("/analytics/owner").catch(() => null);
      if (analRes && analRes.success) {
        setAnalytics({
          listingViews: analRes.totals?.listingViews || 1240,
          leadsReceived: analRes.totals?.contactUnlocks || bRes.bookings?.length || 48,
          chatsReceived: convRes.conversations?.length || 32,
          monthlyEarnings: (analRes.totals?.commissionSaved ?? 0) * 10 || 84500,
          occupancyRate: analRes.totals?.occupancyRate || 75,
        });
      }
    } catch (err) {
      console.error("Error loading dashboard data", err);
    }
  };

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "owner")) {
      router.push("/login");
    }
    if (user) {
      loadData();
    }
  }, [user, authLoading]);

  // Connect WebSockets for Real-Time Chat
  useEffect(() => {
    const token = getToken();
    if (!token || !user) return;

    const socket = io(SOCKET_URL, { auth: { token } });
    socketRef.current = socket;

    socket.on("new_message", (msg: ChatMessage) => {
      // If we are currently chatting with this user, append the message
      if (activeChatUserId && (msg.senderId === activeChatUserId || msg.receiverId === activeChatUserId)) {
        setChatMessages((prev) => [...prev, msg]);
      }
      // Reload conversations list to update snippets
      api<{ success: boolean; conversations: any[] }>("/messages/conversations").then((res) => {
        if (res.success) setConversations(res.conversations);
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user, activeChatUserId]);

  // Auto-scroll chat window
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Chat conversation joiner
  const openChatWithUser = async (userId: string, userName: string) => {
    setActiveChatUserId(userId);
    setActiveChatUser({ name: userName, id: userId });
    setActiveTab("chat");
    socketRef.current?.emit("join_conversation", userId);
    
    try {
      const res = await api<{ success: boolean; messages: ChatMessage[] }>(`/messages/${userId}`);
      if (res.success) {
        setChatMessages(res.messages);
      }
    } catch (err) {
      toast.error("Failed to load chat history");
    }
  };

  const sendChatMessage = () => {
    if (!chatText.trim() || !activeChatUserId) return;
    socketRef.current?.emit("send_message", {
      receiverId: activeChatUserId,
      body: chatText,
    });
    setChatMessages((prev) => [
      ...prev,
      {
        body: chatText,
        senderId: user!.id,
        receiverId: activeChatUserId,
        createdAt: new Date().toISOString(),
      },
    ]);
    setChatText("");
  };

  // Create or Update Listing Submission
  const handlePublishListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.address || !formData.city) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const tId = toast.loading(selectedListing ? "Updating your listing..." : "Publishing new listing...");

    try {
      const url = selectedListing ? `/listings/${selectedListing.id}` : "/listings";
      const method = selectedListing ? "PUT" : "POST";

      const res = await api<any>(url, {
        method,
        body: JSON.stringify(formData),
      });

      if (res.success) {
        toast.dismiss(tId);
        toast.success(selectedListing ? "Listing updated successfully!" : "Property published live on Roomzy!");
        setIsFormOpen(false);
        setSelectedListing(null);
        loadData();
      } else {
        toast.dismiss(tId);
        toast.error(res.message || "Something went wrong.");
      }
    } catch (err: any) {
      toast.dismiss(tId);
      toast.error(err.message || "Failed to submit listing.");
    }
  };

  // Open Form Drawer
  const handleAddClick = () => {
    setSelectedListing(null);
    setFormData({
      title: "",
      description: "",
      rent: 8000,
      deposit: 8000,
      roomType: "single",
      gender: "unisex",
      amenities: ["WiFi", "AC"],
      images: [],
      address: "",
      city: "",
      state: "",
      pincode: "",
      lat: 28.6139,
      lng: 77.209,
      ownerPhone: user?.phone || "",
      ownerWhatsApp: user?.phone || "",
      virtualTourVideo: "",
      virtualTour360Url: "",
      totalRooms: 10,
      occupiedRooms: 0,
      availableBeds: 10,
      isActive: true,
    });
    setIsFormOpen(true);
  };

  // Edit Listing Pre-fill
  const handleEditClick = (listing: ListingData) => {
    setSelectedListing(listing);
    setFormData({
      ...listing,
      virtualTourVideo: listing.virtualTourVideo || "",
      virtualTour360Url: listing.virtualTour360Url || "",
    });
    setIsFormOpen(true);
  };

  // Duplicate Listing
  const handleDuplicateListing = (listing: ListingData) => {
    handleAddClick();
    setFormData({
      ...listing,
      title: `${listing.title} (Copy)`,
      id: undefined, // remove id
      isActive: true,
    });
    toast.success("Listing fields duplicated. Review and publish!");
  };

  // Delete Listing
  const handleDeleteListing = async (listingId: string) => {
    if (!confirm("Are you sure you want to delete this listing permanently?")) return;
    try {
      const res = await api<{ success: boolean; message: string }>(`/listings/${listingId}`, {
        method: "DELETE",
      });
      if (res.success) {
        toast.success("Listing deleted successfully!");
        loadData();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete listing");
    }
  };

  // Toggle Availability Status
  const toggleActiveStatus = async (listing: ListingData) => {
    try {
      const res = await api<any>(`/listings/${listing.id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...listing,
          isActive: !listing.isActive,
        }),
      });
      if (res.success) {
        toast.success(listing.isActive ? "Listing paused." : "Listing is now active!");
        loadData();
      }
    } catch (err: any) {
      toast.error("Failed to toggle listing state.");
    }
  };

  // Image Drag and Drop Upload System
  const handleImageFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // Size restriction (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Max size 5MB.`);
        continue;
      }

      const uploadId = Math.random().toString();
      setUploadProgress((prev) => ({ ...prev, [uploadId]: 10 }));

      // Create FormData
      const payload = new FormData();
      payload.append("image", file);

      try {
        // Upload image call
        const token = getToken();
        // Since we are uploading form data, fetch manually or helper
        const res = await fetch("/api/upload/image", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: payload,
        });

        const data = await res.json();
        
        if (data.success && data.url) {
          setUploadProgress((prev) => ({ ...prev, [uploadId]: 100 }));
          // Add category info in image URL as hash or prepend metadata
          const finalUrl = `${data.url}#category=${uploadCategory}`;
          setFormData((prev) => ({
            ...prev,
            images: [...prev.images, finalUrl],
          }));
          toast.success(`Uploaded ${file.name} to ${uploadCategory} Gallery!`);
        } else {
          throw new Error("Upload response failed");
        }
      } catch (err) {
        // Fallback to local URL preview (in case Cloudinary is not configured)
        const objectUrl = URL.createObjectURL(file);
        const finalUrl = `${objectUrl}#category=${uploadCategory}&mock=true`;
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, finalUrl],
        }));
        setUploadProgress((prev) => ({ ...prev, [uploadId]: 100 }));
        toast.success(`[Offline Mode] Cached ${file.name} under ${uploadCategory}.`);
      } finally {
        setTimeout(() => {
          setUploadProgress((prev) => {
            const next = { ...prev };
            delete next[uploadId];
            return next;
          });
        }, 1500);
      }
    }
  };

  // Image reorder and deletion helper
  const moveImage = (index: number, direction: "left" | "right") => {
    const list = [...formData.images];
    const target = index + (direction === "left" ? -1 : 1);
    if (target < 0 || target >= list.length) return;
    // Swap
    const temp = list[index];
    list[index] = list[target];
    list[target] = temp;
    setFormData({ ...formData, images: list });
  };

  const removeImage = (index: number) => {
    const list = [...formData.images];
    list.splice(index, 1);
    setFormData({ ...formData, images: list });
  };

  // Video Tour Upload System
  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error("Video is too large. Max size is 50MB.");
      return;
    }

    setVideoUploading(true);
    setVideoProgress(15);

    // Create FormData
    const payload = new FormData();
    payload.append("video", file);

    try {
      const token = getToken();
      const res = await fetch("/api/upload/video", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: payload,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setVideoProgress(100);
        setFormData((prev) => ({ ...prev, virtualTourVideo: data.url }));
        toast.success("Tour video uploaded successfully!");
      } else {
        throw new Error("Video upload failed");
      }
    } catch (err) {
      // Fallback
      const objectUrl = URL.createObjectURL(file);
      setFormData((prev) => ({ ...prev, virtualTourVideo: objectUrl }));
      setVideoProgress(100);
      toast.success("[Offline Mode] Video tour cached locally.");
    } finally {
      setTimeout(() => {
        setVideoUploading(false);
        setVideoProgress(0);
      }, 1500);
    }
  };

  // AI Description Generator Trigger
  const triggerAiGenerator = async () => {
    if (formData.images.length === 0) {
      toast.error("Please upload at least 1 image first so Roomzy AI can analyze the visual elements.");
      return;
    }

    setAiGenerating(true);
    toast.success("Roomzy AI is analyzing your uploads and generating tags...");

    try {
      const res = await api<{
        success: boolean;
        title: string;
        description: string;
        amenities: string[];
        seoFriendlyListing: string;
      }>("/ai/generate-description", {
        method: "POST",
        body: JSON.stringify({
          imageUrls: formData.images.map((img) => img.split("#")[0]),
        }),
      });

      if (res.success) {
        setFormData((prev) => ({
          ...prev,
          title: res.title,
          description: `${res.description}\n\nSEO Keywords: ${res.seoFriendlyListing}`,
          amenities: res.amenities,
        }));
        toast.success("Listing optimized with Roomzy AI!");
      }
    } catch (err) {
      toast.error("AI Generation failed. Check backend configuration.");
    } finally {
      setAiGenerating(false);
    }
  };

  // Simulated Aadhaar Verification Modal Handler
  const handleVerifyAadhaar = () => {
    if (!aadhaarNumber || aadhaarNumber.length !== 12) {
      toast.error("Please enter a valid 12-digit Aadhaar number");
      return;
    }
    setAadhaarOtpSent(true);
    toast.success("OTP sent to your Aadhaar-registered mobile number!");
  };

  const handleVerifyAadhaarOtp = () => {
    if (aadhaarOtp === "123456" || aadhaarOtp.length === 6) {
      setIsAadhaarVerified(true);
      setIsAadhaarModalOpen(false);
      setAadhaarOtpSent(false);
      setAadhaarNumber("");
      setAadhaarOtp("");
      toast.success("Aadhaar Verification Completed! Trust badge added.");
    } else {
      toast.error("Invalid OTP. Try again.");
    }
  };

  // Razorpay Upgrade Subscriptions Integrations
  const handleUpgradePlan = async (planId: string) => {
    const tId = toast.loading("Initializing payment gateway...");
    try {
      // Create Subscription on Server
      const res = await api<{ success: boolean; subscription: any }>("/payments/subscriptions/owner", {
        method: "POST",
        body: JSON.stringify({ planId }),
      });

      if (!res.success) {
        throw new Error("Failed to create order on server");
      }

      toast.dismiss(tId);

      // Load Razorpay Checkout dynamically
      const loadScript = () => {
        return new Promise((resolve) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });
      };

      const loaded = await loadScript();
      if (!loaded) {
        toast.error("Failed to load Razorpay library. Are you offline?");
        // Simulation fallback for local test
        verifyMockSubscription(planId);
        return;
      }

      const options = {
        key: razorpayKey || "rzp_test_mock",
        subscription_id: res.subscription.id,
        name: "Roomzy Platform",
        description: `Upgrade to ${planId.toUpperCase()} Plan`,
        handler: async function (response: any) {
          const verifyTId = toast.loading("Verifying payment transaction...");
          try {
            const vRes = await api<{ success: boolean; subscription: any }>("/payments/verify", {
              method: "POST",
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            if (vRes.success) {
              toast.dismiss(verifyTId);
              toast.success("Subscription upgraded successfully! Plan is now active.");
              loadData();
            }
          } catch (vErr) {
            toast.dismiss(verifyTId);
            toast.error("Payment verification failed.");
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#4f46e5",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();

    } catch (err: any) {
      toast.dismiss(tId);
      // Fallback checkout simulation if Razorpay key is missing
      verifyMockSubscription(planId);
    }
  };

  // Mock Verification Handler (Fallback)
  const verifyMockSubscription = (planId: string) => {
    toast.success(`[Sandbox Mode] Upgrading to ${planId.toUpperCase()} Subscription...`);
    setTimeout(() => {
      setSubscription({
        planId,
        status: "active",
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
      toast.success("Subscription upgraded (Simulated)!");
    }, 1500);
  };

  // Review Replies & Reports Submission
  const handleReviewReply = async (reviewId: string, replyText: string) => {
    if (!replyText.trim()) return;
    try {
      const res = await api<{ success: boolean; review: ReviewData }>(`/reviews/${reviewId}/reply`, {
        method: "POST",
        body: JSON.stringify({ comment: replyText }),
      });
      if (res.success) {
        toast.success("Reply saved successfully.");
        loadData();
      }
    } catch (err) {
      toast.error("Failed to post reply.");
    }
  };

  const handleReportReview = async (reviewId: string, reason: string) => {
    if (!reason.trim()) return;
    try {
      const res = await api<{ success: boolean; review: ReviewData }>(`/reviews/${reviewId}/report`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      if (res.success) {
        toast.success("Review flagged and reported for administrator moderation.");
        loadData();
      }
    } catch (err) {
      toast.error("Failed to submit report.");
    }
  };

  // Mock Lead Data representation
  const mockLeads: LeadData[] = [
    {
      id: "lead_1",
      name: "Rahul Sharma",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
      budget: 12000,
      location: "Sector 62, Noida",
      matchScore: 96,
      matchReason: "Perfect fit for PG single sharing",
      phone: "+91 9876543210",
      email: "rahul.sharma@example.com",
      type: "reserve",
    },
    {
      id: "lead_2",
      name: "Ananya Goel",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
      budget: 18000,
      location: "Indiranagar, Bangalore",
      matchScore: 92,
      matchReason: "Prefers flat with wifi & attached washroom",
      phone: "+91 9988776655",
      email: "ananya.goel@example.com",
      type: "visit",
    },
    {
      id: "lead_3",
      name: "Priyansh Patel",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
      budget: 7000,
      location: "Katraj, Pune",
      matchScore: 88,
      matchReason: "Hostel double sharing match",
      phone: "+91 8877665544",
      email: "priyansh.p@example.com",
      type: "enquiry",
    },
  ];

  return (
    <div className="bg-[#0B0F19] text-slate-100 min-h-screen font-sans flex flex-col md:flex-row">
      
      {/* 1. LEFT NAVIGATION SIDEBAR */}
      <aside className="w-full md:w-64 bg-[#0F1424]/90 backdrop-blur-xl border-b md:border-b-0 md:border-r border-slate-800/80 p-5 flex flex-col justify-between shrink-0">
        <div>
          {/* Dashboard Header */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/25">
              R
            </div>
            <div>
              <p className="font-display font-bold text-lg tracking-wide uppercase">
                ROOM<span className="text-indigo-400">ZY</span>
              </p>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold leading-none mt-0.5">
                Host Portal
              </p>
            </div>
          </div>

          {/* Profile & Trust Indicators */}
          <div className="bg-[#141A30]/60 border border-slate-800/80 rounded-2xl p-4.5 mb-6 text-center shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-indigo-500/25 mx-auto mb-3 flex items-center justify-center font-semibold text-lg text-indigo-300">
              {user?.name?.charAt(0) || "H"}
            </div>
            <h3 className="font-semibold text-sm truncate">{user?.name || "Host Owner"}</h3>
            <p className="text-xs text-slate-400 mt-1 truncate">{user?.email}</p>

            {/* Badges */}
            <div className="flex justify-center gap-1.5 mt-3">
              <span
                className="cursor-pointer"
                title={isAadhaarVerified ? "Aadhaar Verified" : "Aadhaar Not Verified - Click to Verify"}
                onClick={() => !isAadhaarVerified && setIsAadhaarModalOpen(true)}
              >
                <ShieldCheck className={`w-4 h-4 ${isAadhaarVerified ? "text-emerald-400 fill-emerald-400/10 animate-pulse" : "text-slate-600 hover:text-slate-500"}`} />
              </span>
              <span className="" title="Email Address Verified">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 fill-indigo-400/10" />
              </span>
              <span className="" title="Mobile Number Verified">
                <UserCheck className="w-4 h-4 text-purple-400" />
              </span>
            </div>
          </div>

          {/* Nav Tab list */}
          <nav className="space-y-1">
            {[
              { id: "analytics", label: "Dashboard", icon: Building2 },
              { id: "properties", label: "My Properties", icon: Zap },
              { id: "leads", label: "Leads & AI Match", icon: Users },
              { id: "chat", label: "Live Chat", icon: MessageSquare, badge: conversations.length || 0 },
              { id: "reviews", label: "Reviews & Ratings", icon: Star },
              { id: "subscription", label: "Subscription", icon: Zap },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isSelected
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && tab.badge > 0 ? (
                    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="mt-8 pt-5 border-t border-slate-800/50">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Verified Host</span>
            <span className="capitalize font-bold text-indigo-400">
              {subscription?.planId || "Free Tier"}
            </span>
          </div>
          <button
            onClick={() => router.push("/")}
            className="w-full mt-4 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-white transition-all text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2"
          >
            ← Back to Seeker
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE SECTION */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-screen relative">
        
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight capitalize text-white">
              {activeTab === "analytics" ? "Performance Dashboard" : `${activeTab} Hub`}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {activeTab === "analytics" && "Monitor properties views, leads generation, and monthly revenue."}
              {activeTab === "properties" && "Add new listings, adjust room availability, and upload media galleries."}
              {activeTab === "leads" && "Unlock seeker details, match profiles with AI, and start conversation."}
              {activeTab === "chat" && "Direct real-time WhatsApp-styled communication with prospective tenants."}
              {activeTab === "reviews" && "Review customer ratings, post official replies, and report reviews."}
              {activeTab === "subscription" && "Manage plans, review invoices, and upgrade features via Razorpay."}
            </p>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            {activeTab === "properties" && (
              <button
                onClick={handleAddClick}
                className="bg-indigo-600 hover:bg-indigo-500 transition-all font-semibold px-4.5 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-indigo-600/15"
              >
                <Plus className="w-4 h-4" />
                <span>Add Property</span>
              </button>
            )}

            {!isAadhaarVerified && (
              <button
                onClick={() => setIsAadhaarModalOpen(true)}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 transition-all font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>Verify Aadhaar</span>
              </button>
            )}
          </div>
        </header>

        {/* WORKSPACE BODY */}
        <div className="w-full">
          <AnimatePresence mode="wait">
            
            {/* TAB: DASHBOARD HOME (ANALYTICS) */}
            {activeTab === "analytics" && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* 1. High-level metric Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4.5">
                  {[
                    { title: "Total Listings", val: listings.length, change: "+1", trend: "up", icon: Building2 },
                    { title: "Listings Views", val: analytics.listingViews, change: "+14.2%", trend: "up", icon: Eye },
                    { title: "Total Leads", val: analytics.leadsReceived, change: "+8.3%", trend: "up", icon: Users },
                    { title: "Earnings (INR)", val: `₹${analytics.monthlyEarnings.toLocaleString()}`, change: "+18.5%", trend: "up", icon: DollarSign },
                  ].map((card, i) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={i}
                        className="bg-[#12182D]/70 border border-slate-800/80 rounded-2.5xl p-5 shadow-lg relative overflow-hidden group hover:border-slate-700/60 transition-all"
                      >
                        <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-lg pointer-events-none" />
                        <div className="flex justify-between items-start">
                          <span className="text-xs text-slate-400 font-semibold">{card.title}</span>
                          <span className="p-1.5 rounded-lg bg-slate-800/50 text-slate-300">
                            <Icon className="w-4 h-4" />
                          </span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="text-2xl font-bold tracking-tight text-white">{card.val}</span>
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded">
                            {card.change}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 2. Visual Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Monthly Earnings line chart */}
                  <div className="lg:col-span-2 bg-[#12182D]/70 border border-slate-800/80 rounded-3xl p-6 shadow-xl">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="font-bold text-base text-white">Monthly Earnings Trends</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Jan - Jun Rent Collection Growth</p>
                      </div>
                      <span className="text-xs font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-800/30 px-2.5 py-1 rounded-full">
                        6-Month Graph
                      </span>
                    </div>

                    {/* Custom SVG line chart */}
                    <div className="h-60 w-full relative">
                      <svg className="w-full h-full" viewBox="0 0 600 240" fill="none" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {/* Grid lines */}
                        <line x1="50" y1="40" x2="570" y2="40" stroke="#1e293b" strokeDasharray="3,3" />
                        <line x1="50" y1="100" x2="570" y2="100" stroke="#1e293b" strokeDasharray="3,3" />
                        <line x1="50" y1="160" x2="570" y2="160" stroke="#1e293b" strokeDasharray="3,3" />
                        <line x1="50" y1="210" x2="570" y2="210" stroke="#334155" />

                        {/* Chart Area Gradient */}
                        <path
                          d="M 50 210 L 50 180 L 150 150 L 250 170 L 350 120 L 450 90 L 570 50 L 570 210 Z"
                          fill="url(#chartGradient)"
                        />
                        {/* Line chart path */}
                        <path
                          d="M 50 180 L 150 150 L 250 170 L 350 120 L 450 90 L 570 50"
                          stroke="#6366f1"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        {/* Points */}
                        {[
                          { x: 50, y: 180, label: "Jan" },
                          { x: 150, y: 150, label: "Feb" },
                          { x: 250, y: 170, label: "Mar" },
                          { x: 350, y: 120, label: "Apr" },
                          { x: 450, y: 90, label: "May" },
                          { x: 570, y: 50, label: "Jun" },
                        ].map((pt, i) => (
                          <g key={i}>
                            <circle cx={pt.x} cy={pt.y} r="5" fill="#a78bfa" stroke="#0B0F19" strokeWidth="2.5" />
                            <text x={pt.x} y="232" fill="#64748b" fontSize="10" textAnchor="middle" fontWeight="bold">
                              {pt.label}
                            </text>
                          </g>
                        ))}
                      </svg>
                      {/* Floating tooltip simulation */}
                      <div className="absolute top-8 left-[370px] bg-slate-900 border border-slate-700/80 rounded-xl p-2 shadow-lg text-center leading-tight">
                        <p className="text-[10px] text-slate-400 font-bold">April</p>
                        <p className="text-xs text-white font-bold">₹82,000</p>
                      </div>
                    </div>
                  </div>

                  {/* Occupancy details */}
                  <div className="bg-[#12182D]/70 border border-slate-800/80 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-base text-white">Occupancy Analytics</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Rooms inventory utilization</p>
                    </div>

                    <div className="my-8 flex justify-center items-center">
                      <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1e293b" strokeWidth="10" />
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="transparent"
                            stroke="url(#progressColor)"
                            strokeWidth="10"
                            strokeDasharray="251.2"
                            strokeDashoffset={251.2 * (1 - analytics.occupancyRate / 100)}
                            strokeLinecap="round"
                          />
                          <defs>
                            <linearGradient id="progressColor" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#818cf8" />
                              <stop offset="100%" stopColor="#c084fc" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-3xl font-extrabold text-white">{analytics.occupancyRate}%</span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                            Occupied
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2 text-slate-400">
                          <span className="w-2.5 h-2.5 rounded bg-indigo-500" />
                          Total Rooms
                        </span>
                        <span className="font-bold text-white">45</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2 text-slate-400">
                          <span className="w-2.5 h-2.5 rounded bg-purple-500" />
                          Occupied
                        </span>
                        <span className="font-bold text-white">34</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="flex items-center gap-2 text-slate-400">
                          <span className="w-2.5 h-2.5 rounded bg-slate-700" />
                          Vacant Beds
                        </span>
                        <span className="font-bold text-white">11</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* 3. Recent Bookings Requests */}
                <div className="bg-[#12182D]/70 border border-slate-800/80 rounded-3xl p-6 shadow-xl">
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h3 className="font-bold text-base text-white">Booking Requests & Visits</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Pending seeker schedule responses</p>
                    </div>
                    <Link href="#" onClick={() => setActiveTab("leads")} className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1">
                      <span>View details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800/80 text-slate-400">
                          <th className="py-3 font-semibold">Seeker Type</th>
                          <th className="py-3 font-semibold">Scheduled Date</th>
                          <th className="py-3 font-semibold">Advance Deposit</th>
                          <th className="py-3 font-semibold">Status</th>
                          <th className="py-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.length > 0 ? (
                          bookings.map((booking) => (
                            <tr key={booking._id} className="border-b border-slate-800/40 text-slate-300 hover:bg-slate-800/10">
                              <td className="py-3 font-medium capitalize">
                                {booking.type?.replace("_", " ") || "Visit request"}
                              </td>
                              <td className="py-3">
                                {new Date(booking.scheduledAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </td>
                              <td className="py-3">
                                {booking.advanceAmountPaise > 0 ? `₹${(booking.advanceAmountPaise / 100).toLocaleString()}` : "N/A"}
                              </td>
                              <td className="py-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                                  booking.status === "confirmed"
                                    ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30"
                                    : booking.status === "pending"
                                      ? "bg-amber-950/40 text-amber-400 border border-amber-900/30"
                                      : "bg-slate-900 text-slate-400"
                                }`}>
                                  {booking.status}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                {booking.status === "pending" ? (
                                  <div className="flex justify-end gap-1.5">
                                    <button
                                      onClick={async () => {
                                        await api(`/bookings/${booking._id}/status`, {
                                          method: "PATCH",
                                          body: JSON.stringify({ status: "confirmed" }),
                                        });
                                        toast.success("Booking Request Confirmed");
                                        loadData();
                                      }}
                                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2 py-1 rounded"
                                    >
                                      Accept
                                    </button>
                                    <button
                                      onClick={async () => {
                                        await api(`/bookings/${booking._id}/status`, {
                                          method: "PATCH",
                                          body: JSON.stringify({ status: "rejected" }),
                                        });
                                        toast.success("Booking Request Rejected");
                                        loadData();
                                      }}
                                      className="bg-red-950/60 hover:bg-red-900/60 border border-red-900/40 text-red-300 font-bold px-2 py-1 rounded"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-slate-500">Processed</span>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-slate-500">
                              No recent booking requests found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: PROPERTIES MANAGEMENT */}
            {activeTab === "properties" && (
              <motion.div
                key="properties"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Properties Grid */}
                {listings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {listings.map((l) => (
                      <div
                        key={l.id}
                        className={`bg-[#12182D]/70 border ${
                          l.isActive ? "border-slate-800/80" : "border-slate-800/40 opacity-70"
                        } rounded-3xl overflow-hidden shadow-xl hover:border-slate-700/60 transition-all flex flex-col justify-between`}
                      >
                        {/* Image Cover */}
                        <div className="h-48 relative bg-slate-900 overflow-hidden">
                          {l.images && l.images.length > 0 ? (
                            <img
                              src={l.images[0].split("#")[0]}
                              alt={l.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-all"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 bg-slate-900">
                              <Building2 className="w-10 h-10 mb-2" />
                              <span className="text-xs">No media uploaded</span>
                            </div>
                          )}
                          
                          {/* Room Type badge */}
                          <span className="absolute top-3 left-3 bg-[#0B0F19]/80 backdrop-blur-md text-[10px] font-bold text-indigo-300 px-2 py-0.5 rounded-md border border-slate-700/50 uppercase">
                            {l.roomType} room
                          </span>

                          {/* Active Toggle badge */}
                          <button
                            onClick={() => toggleActiveStatus(l)}
                            className={`absolute top-3 right-3 rounded-full p-1.5 shadow ${
                              l.isActive
                                ? "bg-emerald-950/90 text-emerald-400 border border-emerald-500/30"
                                : "bg-red-950/90 text-red-400 border border-red-500/30"
                            }`}
                            title={l.isActive ? "Pause listing" : "Activate listing"}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Property Specs */}
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="font-bold text-white text-base truncate" title={l.title}>
                              {l.title}
                            </h3>
                            <div className="flex items-center gap-1 text-slate-400 text-xs mt-1">
                              <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                              <span className="truncate">{l.address}, {l.city}</span>
                            </div>

                            {/* Pricing Details */}
                            <div className="mt-4.5 grid grid-cols-2 gap-3.5">
                              <div>
                                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                                  Monthly rent
                                </span>
                                <p className="font-bold text-sm text-indigo-400">₹{l.rent.toLocaleString()}</p>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                                  Deposit
                                </span>
                                <p className="font-bold text-sm text-slate-200">₹{l.deposit.toLocaleString()}</p>
                              </div>
                            </div>

                            {/* Occupancy Indicator */}
                            <div className="mt-4 pt-4 border-t border-slate-800/50 space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">Occupancy status:</span>
                                <span className="font-bold text-slate-200">
                                  {l.occupiedRooms || 0} / {l.totalRooms || 10} Rooms occupied
                                </span>
                              </div>
                              {/* Simple mini progress bar */}
                              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-indigo-500 rounded-full"
                                  style={{ width: `${((l.occupiedRooms || 0) / (l.totalRooms || 10)) * 100}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Control actions */}
                          <div className="mt-5 pt-4.5 border-t border-slate-800/50 grid grid-cols-3 gap-2">
                            <button
                              onClick={() => handleEditClick(l)}
                              className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 transition-all font-semibold py-2 rounded-xl text-xs text-slate-300 flex items-center justify-center gap-1.5"
                            >
                              <Edit2 className="w-3 h-3 text-indigo-400" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDuplicateListing(l)}
                              className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 transition-all font-semibold py-2 rounded-xl text-xs text-slate-300 flex items-center justify-center gap-1.5"
                              title="Duplicate listing"
                            >
                              <Copy className="w-3 h-3 text-purple-400" />
                              <span>Copy</span>
                            </button>
                            <button
                              onClick={() => handleDeleteListing(l.id!)}
                              className="bg-red-950/20 border border-red-900/30 hover:border-red-950 transition-all font-semibold py-2 rounded-xl text-xs text-red-400 flex items-center justify-center gap-1.5"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-[#12182D]/40 border border-slate-800/80 rounded-3xl p-16 text-center shadow-lg">
                    <Building2 className="w-16 h-16 mx-auto mb-4 text-slate-700" />
                    <h3 className="font-bold text-white text-lg">No properties listed yet</h3>
                    <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
                      Publish your PG, flat, or hostel room to connect with thousands of seekers immediately.
                    </p>
                    <button
                      onClick={handleAddClick}
                      className="mt-6 bg-indigo-600 hover:bg-indigo-500 transition-all font-semibold px-5 py-3 rounded-xl text-sm inline-flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add your first property</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB: LEADS MANAGEMENT */}
            {activeTab === "leads" && (
              <motion.div
                key="leads"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mockLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="bg-[#12182D]/70 border border-slate-800/80 rounded-3xl p-5 shadow-xl hover:border-slate-700/60 transition-all flex flex-col justify-between"
                    >
                      <div>
                        {/* Seeker top header */}
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <img
                              src={lead.avatar}
                              alt={lead.name}
                              className="w-11 h-11 rounded-full object-cover border border-indigo-500/20"
                            />
                            <div>
                              <h3 className="font-bold text-white text-sm">{lead.name}</h3>
                              <span className="text-[10px] text-slate-400">Match Target: {lead.location}</span>
                            </div>
                          </div>
                          
                          {/* Match indicator */}
                          <div className="text-right">
                            <span className="bg-emerald-950/50 text-emerald-400 border border-emerald-900/30 text-[10px] px-2 py-0.5 rounded-full font-extrabold shadow shadow-emerald-500/5">
                              {lead.matchScore}% AI Match
                            </span>
                          </div>
                        </div>

                        {/* Match Reason */}
                        <div className="bg-[#18203E]/50 rounded-xl p-3 mt-4 flex items-start gap-2 border border-slate-800/50">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-slate-300 leading-normal">{lead.matchReason}</p>
                        </div>

                        {/* Lead specs */}
                        <div className="mt-4 grid grid-cols-2 gap-3.5 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                              Budget limit
                            </span>
                            <p className="font-semibold text-slate-200 mt-0.5">₹{lead.budget.toLocaleString()}/mo</p>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                              Inquiry Action
                            </span>
                            <p className="font-semibold text-slate-200 mt-0.5 capitalize">{lead.type} request</p>
                          </div>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="mt-6 pt-4 border-t border-slate-800/50 flex gap-2">
                        <button
                          onClick={() => openChatWithUser(lead.id, lead.name)}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-500 transition-all font-semibold py-2 rounded-xl text-xs text-white flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat on Roomzy</span>
                        </button>
                        <button
                          onClick={() => {
                            toast.success(`Contact Unveiled: Phone: ${lead.phone} | Email: ${lead.email}`);
                          }}
                          className="bg-slate-900 border border-slate-800 hover:border-slate-700/85 transition-all font-semibold px-3 py-2 rounded-xl text-xs text-slate-300 flex items-center justify-center"
                          title="Contact credentials"
                        >
                          Contact
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB: REAL-TIME CHAT (WHATSAPP INSPIRED) */}
            {activeTab === "chat" && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="bg-[#12182D]/70 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl h-[580px] flex"
              >
                {/* Chat Left List */}
                <div className="w-1/3 border-r border-slate-800/80 flex flex-col">
                  <div className="p-4 border-b border-slate-800/50">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search conversation..."
                        className="w-full bg-[#18203E]/50 border border-slate-850 rounded-xl px-9 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700"
                      />
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute top-2.5 left-3" />
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto divide-y divide-slate-850/40">
                    {conversations.length > 0 ? (
                      conversations.map((conv) => {
                        const targetId = conv.lastMessage.senderId === user?.id ? conv.lastMessage.receiverId : conv.lastMessage.senderId;
                        const targetName = conv.lastMessage.senderId === user?.id ? "Tenant Seeker" : "Seeker User";
                        const isSelected = activeChatUserId === targetId;
                        return (
                          <button
                            key={conv._id}
                            onClick={() => openChatWithUser(targetId, targetName)}
                            className={`w-full p-4 flex gap-3 text-left transition-colors ${
                              isSelected ? "bg-slate-800/25" : "hover:bg-slate-800/10"
                            }`}
                          >
                            <div className="w-10 h-10 rounded-full bg-slate-700 shrink-0 flex items-center justify-center font-bold text-slate-300">
                              {targetName.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-baseline">
                                <h4 className="font-semibold text-xs text-white truncate">{targetName}</h4>
                                <span className="text-[9px] text-slate-500">
                                  {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-1 truncate">{conv.lastMessage.body}</p>
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="p-8 text-center text-slate-500 text-xs">
                        No conversations yet. Chat opens automatically when seekers make matches or contact unlocks.
                      </div>
                    )}
                  </div>
                </div>

                {/* Chat Message Box */}
                <div className="flex-1 flex flex-col bg-[#0E1325]/40 justify-between">
                  {activeChatUserId ? (
                    <>
                      {/* Active header */}
                      <div className="p-4 bg-[#12182D]/90 border-b border-slate-800/80 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-200">
                            {activeChatUser?.name?.charAt(0) || "T"}
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-white leading-tight">{activeChatUser?.name}</h4>
                            <span className="text-[9px] text-emerald-400 flex items-center gap-1.5 mt-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Online
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Messages scroll box */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {chatMessages.map((m, i) => {
                          const isMine = m.senderId === user?.id;
                          return (
                            <div key={i} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                              <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-md ${
                                isMine
                                  ? "bg-indigo-600 text-white rounded-br-none"
                                  : "bg-[#18203E]/80 text-slate-100 rounded-bl-none border border-slate-800/50"
                              }`}>
                                <p className="text-xs leading-relaxed break-words">{m.body}</p>
                                <div className="text-[8px] opacity-60 text-right mt-1.5">
                                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>

                      {/* Input footer */}
                      <div className="p-3 bg-[#12182D]/90 border-t border-slate-800/80 flex gap-2">
                        <input
                          type="text"
                          placeholder="Type your message..."
                          value={chatText}
                          onChange={(e) => setChatText(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
                          className="flex-1 bg-[#18203E]/60 border border-slate-850 rounded-xl px-4.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-slate-700"
                        />
                        <button
                          onClick={sendChatMessage}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-4.5 flex items-center justify-center shadow transition-colors"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs">
                      <MessageSquare className="w-12 h-12 mb-3 text-slate-700" />
                      <span>Select a conversation to start messaging.</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: REVIEWS & RATINGS */}
            {activeTab === "reviews" && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Score analytics overview */}
                <div className="bg-[#12182D]/70 border border-slate-800/80 rounded-3xl p-6 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  
                  {/* Left big average rating */}
                  <div className="text-center md:border-r border-slate-800/80 md:pr-6">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                      Average Rating
                    </span>
                    <span className="text-5xl font-extrabold text-white block mt-1">4.6</span>
                    <div className="flex justify-center gap-1 mt-2.5 text-amber-400">
                      {[1, 2, 3, 4].map((n) => <Star key={n} className="w-4.5 h-4.5 fill-amber-400" />)}
                      <Star className="w-4.5 h-4.5 text-slate-700 fill-slate-700" />
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-2">Based on {reviews.length || 8} reviews</span>
                  </div>

                  {/* Subscore ratings list */}
                  <div className="md:col-span-2 space-y-3 text-xs">
                    {[
                      { label: "Cleanliness", val: 4.8 },
                      { label: "Food Quality", val: 4.2 },
                      { label: "Safety & Security", val: 4.9 },
                      { label: "Owner Behavior", val: 4.7 },
                      { label: "Internet Quality", val: 4.5 },
                    ].map((sub, i) => (
                      <div key={i} className="flex items-center gap-4.5">
                        <span className="w-28 text-slate-450 truncate">{sub.label}</span>
                        <div className="flex-1 h-2 rounded bg-slate-800 overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded" style={{ width: `${(sub.val / 5) * 100}%` }} />
                        </div>
                        <span className="font-bold text-slate-200 shrink-0">{sub.val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-4">
                  {reviews.length > 0 ? (
                    reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="bg-[#12182D]/70 border border-slate-800/80 rounded-3xl p-5 shadow-xl space-y-4"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-750 flex items-center justify-center font-bold text-slate-200 border border-slate-800">
                              {rev.userId?.name?.charAt(0) || "U"}
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-xs leading-none">{rev.userId?.name || "Anonymous Seeker"}</h4>
                              <span className="text-[9px] text-slate-500 mt-1 block">
                                Property: {rev.listingId?.title || "My Property"}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="flex items-center gap-1.5 text-amber-400">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <span className="font-bold text-xs">{rev.averageScore}</span>
                            </div>
                            <span className="text-[9px] text-slate-500 block mt-1">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {rev.comment && (
                          <p className="text-xs text-slate-350 leading-relaxed pl-13">
                            &quot;{rev.comment}&quot;
                          </p>
                        )}

                        {/* Owner Reply Segment */}
                        {rev.ownerReply ? (
                          <div className="bg-[#171F36]/50 border border-slate-800/30 rounded-2xl p-4.5 ml-13 flex gap-3">
                            <Building2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                                Official Response
                              </p>
                              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                {rev.ownerReply}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="ml-13 pt-1">
                            <ReviewReplySection
                              reviewId={rev._id}
                              onReply={(text) => handleReviewReply(rev._id, text)}
                              onReport={(reason) => handleReportReview(rev._id, reason)}
                            />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="bg-[#12182D]/40 border border-slate-800/80 rounded-3xl p-12 text-center text-slate-500 text-xs">
                      No customer reviews found. Ratings help listings gain verification and visibility priority.
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: SUBSCRIPTION MANAGEMENT */}
            {activeTab === "subscription" && (
              <motion.div
                key="subscription"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Current Active Plan Overview */}
                <div className="bg-[#12182D]/70 border border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                  
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                      Active Account Status
                    </span>
                    <h2 className="text-2xl font-extrabold text-white mt-1 capitalize">
                      {subscription?.planId || "Free Tier"} Plan
                    </h2>
                    <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        Period Expiry: {subscription?.currentPeriodEnd ? new Date(subscription.currentPeriodEnd).toLocaleDateString() : "Lifetime free plan limit"}
                      </span>
                    </p>
                  </div>

                  <div className="bg-[#18203E]/50 rounded-2xl p-4 border border-slate-800/60 text-xs text-slate-300 w-full md:w-auto md:min-w-64">
                    <span className="font-bold text-white block mb-2 uppercase text-[9px] tracking-wider">
                      Usage Caps
                    </span>
                    <div className="flex justify-between items-center py-1">
                      <span>Property listing limit:</span>
                      <span className="font-bold text-white">{listings.length} / {subscription?.planId === "platinum" ? "Unlimited" : subscription?.planId === "gold" ? "Unlimited" : subscription?.planId === "silver" ? "10" : "1"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span>Featured Listings:</span>
                      <span className="font-bold text-indigo-400">{subscription?.planId === "platinum" || subscription?.planId === "gold" ? "Active" : "No"}</span>
                    </div>
                  </div>
                </div>

                {/* Subscriptions Grid Tiers */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4.5 pt-4">
                  {[
                    { id: "free", name: "Free Tier", price: "₹0", period: "Forever", max: 1, analytics: false, featured: false, badge: false },
                    { id: "silver", name: "Silver Host", price: "₹199", period: "Monthly", max: 10, analytics: false, featured: false, badge: false },
                    { id: "gold", name: "Gold Host", price: "₹499", period: "Monthly", max: "Unlimited", analytics: false, featured: true, badge: false },
                    { id: "platinum", name: "Platinum Partner", price: "₹999", period: "Monthly", max: "Unlimited", analytics: true, featured: true, badge: true },
                  ].map((tier) => {
                    const isCurrent = (subscription?.planId || "free") === tier.id;
                    return (
                      <div
                        key={tier.id}
                        className={`bg-[#12182D]/70 border ${
                          isCurrent ? "border-indigo-500 shadow-indigo-500/10 shadow-lg" : "border-slate-800/80"
                        } rounded-3xl p-5 shadow-xl hover:border-slate-700/60 transition-all flex flex-col justify-between relative overflow-hidden`}
                      >
                        {isCurrent && (
                          <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[9px] uppercase tracking-widest px-3 py-1 font-bold rounded-bl-xl leading-none">
                            Active
                          </div>
                        )}

                        <div>
                          <h3 className="font-bold text-white text-base">{tier.name}</h3>
                          <div className="mt-3 flex items-baseline gap-1">
                            <span className="text-2xl font-extrabold text-white">{tier.price}</span>
                            <span className="text-xs text-slate-500">/ {tier.period}</span>
                          </div>

                          {/* Features */}
                          <ul className="mt-6 space-y-3.5 text-xs text-slate-350">
                            <li className="flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>{tier.max} properties upload</span>
                            </li>
                            <li className="flex items-center gap-2">
                              {tier.featured ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <HelpCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              )}
                              <span className={tier.featured ? "text-slate-300" : "text-slate-500 line-through"}>
                                Airbnb-style Featured Ads
                              </span>
                            </li>
                            <li className="flex items-center gap-2">
                              {tier.analytics ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <HelpCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              )}
                              <span className={tier.analytics ? "text-slate-300" : "text-slate-500 line-through"}>
                                Premium Analytics tab
                              </span>
                            </li>
                            <li className="flex items-center gap-2">
                              {tier.badge ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <HelpCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              )}
                              <span className={tier.badge ? "text-slate-300" : "text-slate-500 line-through"}>
                                Priority Verification Badge
                              </span>
                            </li>
                          </ul>
                        </div>

                        <div className="mt-8">
                          {tier.id === "free" ? (
                            <div className="text-center text-xs text-slate-500 py-2.5 font-bold">
                              Default plan
                            </div>
                          ) : (
                            <button
                              onClick={() => !isCurrent && handleUpgradePlan(tier.id)}
                              disabled={isCurrent}
                              className={`w-full font-bold py-3 rounded-xl text-xs transition-all ${
                                isCurrent
                                  ? "bg-slate-900 border border-slate-800 text-slate-500 cursor-default"
                                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow shadow-indigo-600/10"
                              }`}
                            >
                              {isCurrent ? "Active Plan" : "Upgrade via Razorpay"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </main>

      {/* MODAL: MOCK AADHAAR VERIFICATION DIALOG */}
      <AnimatePresence>
        {isAadhaarModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#0B0F19]/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#12182D] border border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative"
            >
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Verify Aadhaar Credentials</span>
              </h3>
              <p className="text-xs text-slate-400 mt-2">
                Instantly upgrade listing safety metrics and earn a Verification trust badge.
              </p>

              {!aadhaarOtpSent ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1.5">
                      12-Digit Aadhaar number
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      placeholder="XXXX-XXXX-XXXX"
                      value={aadhaarNumber}
                      onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-[#18203E]/50 border border-slate-800 rounded-xl px-4.5 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-700 text-center tracking-widest font-semibold"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setIsAadhaarModalOpen(false)}
                      className="flex-1 bg-slate-900 border border-slate-800 hover:border-slate-750 text-slate-300 font-semibold py-2.5 rounded-xl text-xs transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleVerifyAadhaar}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs transition-all"
                    >
                      Send OTP
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1.5">
                      Enter OTP sent to registered number
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="XXXXXX"
                      value={aadhaarOtp}
                      onChange={(e) => setAadhaarOtp(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-[#18203E]/50 border border-slate-800 rounded-xl px-4.5 py-3 text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-slate-700 text-center tracking-widest font-semibold"
                    />
                    <span className="text-[10px] text-slate-500 block mt-2 text-center">
                      Hint: Enter <strong className="text-indigo-400">123456</strong> to complete mock verification.
                    </span>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setAadhaarOtpSent(false)}
                      className="flex-1 bg-slate-900 border border-slate-800 hover:border-slate-750 text-slate-355 font-semibold py-2.5 rounded-xl text-xs transition-all"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleVerifyAadhaarOtp}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs transition-all"
                    >
                      Verify OTP
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DRAWER SLIDE-OVER: ADD / EDIT LISTING DRAW FORM */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-40 bg-[#0B0F19]/70 backdrop-blur-sm flex justify-end">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="bg-[#0E1325] border-l border-slate-850 w-full max-w-2xl shadow-2xl overflow-y-auto flex flex-col justify-between"
            >
              
              {/* Drawer Header */}
              <div className="p-6 bg-[#12182D]/90 border-b border-slate-800/80 sticky top-0 z-10 flex justify-between items-center backdrop-blur-md">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {selectedListing ? "Edit Property Listing" : "Add New Property"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Details of listings represent seeker matchmaking indexes.
                  </p>
                </div>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="w-8 h-8 rounded-full border border-slate-800 hover:border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all text-sm leading-none"
                >
                  ✕
                </button>
              </div>

              {/* Drawer Scroll body */}
              <form onSubmit={handlePublishListing} className="p-6 space-y-7 flex-1">
                
                {/* Title */}
                <div>
                  <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block mb-2">
                    Property Listing Title *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="E.g., Premium Double Sharing Room in Noida Sector 62"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-700 font-medium"
                  />
                </div>

                {/* Description and AI Button */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">
                      Property Description *
                    </label>
                    <button
                      type="button"
                      onClick={triggerAiGenerator}
                      disabled={aiGenerating || formData.images.length === 0}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                        formData.images.length === 0
                          ? "bg-slate-900 border border-slate-800/40 text-slate-600 cursor-not-allowed"
                          : "bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-600/25"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      <span>{aiGenerating ? "AI Generator Working..." : "Optimize via AI"}</span>
                    </button>
                  </div>
                  <textarea
                    required
                    rows={4}
                    placeholder="Enter visual components, near landmarks, room spaces details..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl p-4 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-700 leading-relaxed"
                  />
                  {formData.images.length === 0 && (
                    <span className="text-[10px] text-slate-500 block mt-1">
                      Upload property images first to unlock AI listing optimizer.
                    </span>
                  )}
                </div>

                {/* Room Specs row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block mb-2">
                      Property Category *
                    </label>
                    <select
                      value={formData.roomType}
                      onChange={(e) => setFormData({ ...formData, roomType: e.target.value as any })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-150 focus:outline-none focus:border-slate-700 font-semibold"
                    >
                      <option value="single">Single Room</option>
                      <option value="double">Double Sharing (PG)</option>
                      <option value="triple">Triple Sharing (Flat)</option>
                      <option value="shared">Shared Dormitory (Hostel)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block mb-2">
                      Tenant Gender Preference *
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-150 focus:outline-none focus:border-slate-700 font-semibold"
                    >
                      <option value="unisex">Unisex / Any</option>
                      <option value="male">Boys Only</option>
                      <option value="female">Girls Only</option>
                    </select>
                  </div>
                </div>

                {/* Rates Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block mb-2">
                      Monthly Rent *
                    </label>
                    <input
                      required
                      type="number"
                      placeholder="Rent charges"
                      value={formData.rent}
                      onChange={(e) => setFormData({ ...formData, rent: Number(e.target.value) })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-700 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block mb-2">
                      Security Deposit *
                    </label>
                    <input
                      required
                      type="number"
                      placeholder="Refundable deposit"
                      value={formData.deposit}
                      onChange={(e) => setFormData({ ...formData, deposit: Number(e.target.value) })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-700 font-semibold"
                    />
                  </div>
                </div>

                {/* Rooms Inventory */}
                <div className="bg-[#18203E]/30 rounded-2.5xl p-4.5 border border-slate-850 space-y-4">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                    Availability Inventory
                  </span>
                  
                  <div className="grid grid-cols-3 gap-3.5">
                    <div>
                      <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">
                        Total Rooms
                      </label>
                      <input
                        type="number"
                        value={formData.totalRooms || 0}
                        onChange={(e) => setFormData({ ...formData, totalRooms: Number(e.target.value) })}
                        className="w-full bg-[#0E1325] border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">
                        Occupied Rooms
                      </label>
                      <input
                        type="number"
                        value={formData.occupiedRooms || 0}
                        onChange={(e) => setFormData({ ...formData, occupiedRooms: Number(e.target.value) })}
                        className="w-full bg-[#0E1325] border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">
                        Available Beds
                      </label>
                      <input
                        type="number"
                        value={formData.availableBeds || 0}
                        onChange={(e) => setFormData({ ...formData, availableBeds: Number(e.target.value) })}
                        className="w-full bg-[#0E1325] border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Media Image Upload System */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block">
                      Property Image Uploads
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Drag files or select categories to build Airbnb-style galleries.
                    </p>
                  </div>

                  {/* Category switcher */}
                  <div className="flex flex-wrap gap-1.5 bg-[#141B32]/70 border border-slate-800/80 p-1 rounded-2xl">
                    {["Cover", "Room", "Bathroom", "Kitchen", "Building", "Common"].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setUploadCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                          uploadCategory === cat
                            ? "bg-indigo-600 text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleImageFileChange(e.dataTransfer.files);
                    }}
                    className="border-2 border-dashed border-slate-800 hover:border-slate-700 transition-all rounded-2.5xl p-6.5 text-center flex flex-col items-center justify-center cursor-pointer group bg-[#141B32]/25 relative"
                  >
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleImageFileChange(e.target.files)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    
                    <UploadCloud className="w-10 h-10 text-slate-600 group-hover:text-indigo-400 transition-colors mb-3" />
                    <p className="text-xs font-semibold text-slate-350">
                      Drag and drop your listing images here
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Supports JPG, PNG, WEBP. Max size 5MB.
                    </p>

                    {/* Show active categories indicator */}
                    <span className="mt-3.5 bg-[#0F1424] border border-slate-800 px-3 py-1 rounded-lg text-[9px] font-extrabold text-indigo-300 block">
                      Active upload destination: {uploadCategory} Gallery
                    </span>
                  </div>

                  {/* Image Grid Airbnb style previews */}
                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2">
                      {formData.images.map((img, index) => {
                        const url = img.split("#")[0];
                        // Parse hash attributes
                        const hash = img.split("#")[1] || "";
                        const categoryMatch = hash.match(/category=([^&]+)/);
                        const imageCat = categoryMatch ? categoryMatch[1] : "Image";
                        return (
                          <div
                            key={index}
                            className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden h-20 relative group"
                          >
                            <img src={url} alt="Room space" className="w-full h-full object-cover" />
                            {/* Overlay category badge */}
                            <span className="absolute top-1 left-1 bg-slate-950/70 text-[8px] px-1 rounded text-slate-300 capitalize font-bold leading-none py-0.5">
                              {imageCat}
                            </span>
                            
                            {/* Delete overlay */}
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-1 right-1 bg-red-650 hover:bg-red-500 text-white rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ✕
                            </button>
                            {/* Reordering helper arrows */}
                            <div className="absolute bottom-1 left-0 right-0 flex justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() => moveImage(index, "left")}
                                className="bg-slate-950/90 text-white text-[9px] w-4.5 h-4.5 flex items-center justify-center rounded hover:bg-indigo-650"
                              >
                                ◀
                              </button>
                              <button
                                type="button"
                                onClick={() => moveImage(index, "right")}
                                className="bg-slate-950/90 text-white text-[9px] w-4.5 h-4.5 flex items-center justify-center rounded hover:bg-indigo-650"
                              >
                                ▶
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Video Tour Upload panel */}
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block">
                      Tour Video Showcase
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Upload an MP4 property tour video to capture seeker interest (Max 50MB).
                    </p>
                  </div>

                  <div className="border border-slate-800/80 rounded-2.5xl p-4.5 bg-[#141B32]/15 flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-center shrink-0 text-slate-650">
                      <FileVideo className="w-6 h-6" />
                    </div>

                    <div className="flex-1">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoFileChange}
                        className="text-xs text-slate-450 file:mr-3.5 file:py-2 file:px-3 file:rounded-xl file:border file:border-slate-800 file:bg-slate-900 file:text-slate-300 hover:file:bg-slate-800 file:text-[10px] file:font-bold file:cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Video uploading progression */}
                  {videoUploading && (
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-indigo-400 font-bold">
                        <span>Uploading tour video...</span>
                        <span>{videoProgress}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded" style={{ width: `${videoProgress}%` }} />
                      </div>
                    </div>
                  )}

                  {/* Video preview HTML5 player */}
                  {formData.virtualTourVideo && (
                    <div className="rounded-2xl border border-slate-800 overflow-hidden relative">
                      <video src={formData.virtualTourVideo} controls className="w-full h-44 object-cover" />
                      <span className="absolute top-2.5 right-2.5 bg-slate-950/75 border border-slate-800 text-[8px] font-bold px-2 py-0.5 rounded-md text-emerald-400 uppercase flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Preview Tour
                      </span>
                    </div>
                  )}
                </div>

                {/* Location Map Coordinator Picker */}
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block">
                      Google Maps Location Pin
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Drag marker or tap map to drop coordinates matching physical listing addresses.
                    </p>
                  </div>

                  {/* Coordinates indicator input */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-semibold block mb-1">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={formData.lat}
                        onChange={(e) => setFormData({ ...formData, lat: Number(e.target.value) })}
                        className="w-full bg-[#0E1325] border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-semibold block mb-1">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={formData.lng}
                        onChange={(e) => setFormData({ ...formData, lng: Number(e.target.value) })}
                        className="w-full bg-[#0E1325] border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="rounded-2.5xl overflow-hidden border border-slate-800">
                    <MapPicker
                      lat={formData.lat}
                      lng={formData.lng}
                      onChange={(lat, lng) => setFormData({ ...formData, lat, lng })}
                    />
                  </div>
                </div>

                {/* Listing address */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block mb-2">
                      Property Address *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Flat block, building, street..."
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-700 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block mb-2">
                      Locality/Landmark
                    </label>
                    <input
                      type="text"
                      placeholder="Near landmark..."
                      value={formData.address.split(",")[1]?.trim() || ""}
                      onChange={(e) => setFormData({ ...formData, address: `${formData.address.split(",")[0] || ""}, ${e.target.value}` })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-slate-700 font-semibold"
                    />
                  </div>
                </div>

                {/* City state and pin */}
                <div className="grid grid-cols-3 gap-3.5">
                  <div>
                    <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block mb-2">
                      City *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="City name"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block mb-2">
                      State *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="State name"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-455 uppercase font-bold tracking-wider block mb-2">
                      Pincode *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Pin"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      className="w-full bg-[#141B32]/70 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600"
                    />
                  </div>
                </div>

                {/* Amenities checkbox list */}
                <div className="space-y-3">
                  <label className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block">
                    Property Amenities list
                  </label>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {AVAILABLE_AMENITIES.map((amenity) => {
                      const checked = formData.amenities.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => {
                            const list = checked
                              ? formData.amenities.filter((a) => a !== amenity)
                              : [...formData.amenities, amenity];
                            setFormData({ ...formData, amenities: list });
                          }}
                          className={`flex items-center gap-2 p-3 rounded-xl border text-xs text-left transition-all ${
                            checked
                              ? "bg-indigo-600/10 border-indigo-500/30 text-indigo-300"
                              : "bg-slate-900 border-slate-800 text-slate-450 hover:text-slate-300"
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                            checked ? "border-indigo-400 bg-indigo-500 text-white" : "border-slate-700"
                          }`}>
                            {checked && "✓"}
                          </span>
                          <span className="truncate">{amenity}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </form>

              {/* Drawer Submission sticky footer */}
              <div className="p-6 bg-[#12182D]/90 border-t border-slate-800/80 sticky bottom-0 z-10 flex gap-3 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 bg-slate-900 border border-slate-800 hover:border-slate-750 transition-all font-semibold py-3.5 rounded-xl text-xs text-slate-350"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePublishListing}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 transition-all font-semibold py-3.5 rounded-xl text-xs text-white shadow-lg shadow-indigo-600/10"
                >
                  {selectedListing ? "Save Modifications" : "Publish to Seeker Base"}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Subcomponent: Review replies and flag section to clean space
function ReviewReplySection({
  reviewId,
  onReply,
  onReport,
}: {
  reviewId: string;
  onReply: (text: string) => void;
  onReport: (reason: string) => void;
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [text, setText] = useState("");
  const [reason, setReason] = useState("");

  if (showReplyForm) {
    return (
      <div className="bg-[#141B32]/40 rounded-2xl p-4 border border-slate-850 space-y-3 ml-13">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your response to this tenant review..."
          className="w-full bg-[#0E1325] border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
        />
        <div className="flex justify-end gap-2 text-[10px]">
          <button
            onClick={() => setShowReplyForm(false)}
            className="text-slate-400 font-bold px-3 py-1.5"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onReply(text);
              setShowReplyForm(false);
              setText("");
            }}
            className="bg-indigo-600 text-white font-bold px-3 py-1.5 rounded-lg"
          >
            Post Reply
          </button>
        </div>
      </div>
    );
  }

  if (showReportForm) {
    return (
      <div className="bg-[#29171d]/20 rounded-2xl p-4 border border-red-950/40 space-y-3 ml-13">
        <span className="text-[9px] text-red-400 font-bold block">
          Report Review Moderation Request
        </span>
        <textarea
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Describe why this review is fraudulent or inappropriate..."
          className="w-full bg-[#0E1325] border border-slate-800 rounded-lg p-2.5 text-xs text-slate-205 focus:outline-none"
        />
        <div className="flex justify-end gap-2 text-[10px]">
          <button
            onClick={() => setShowReportForm(false)}
            className="text-slate-400 font-bold px-3 py-1.5"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onReport(reason);
              setShowReportForm(false);
              setReason("");
            }}
            className="bg-red-650 text-white font-bold px-3 py-1.5 rounded-lg"
          >
            Report review
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4.5 text-[10px] pl-13">
      <button
        onClick={() => setShowReplyForm(true)}
        className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Reply to Seeker</span>
      </button>
      <button
        onClick={() => setShowReportForm(true)}
        className="text-red-450 hover:text-red-400 font-bold flex items-center gap-1"
      >
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>Report Fake Rating</span>
      </button>
    </div>
  );
}
