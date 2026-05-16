/**
 * URL Endpoints for ARA Backend API
 * Aligned with Vogy Backend Documentation
 */

// Toggle between Local and Production
const IS_PRODUCTION = true;
const BASE_URL = IS_PRODUCTION 
  ? 'https://vogy-backend.onrender.com/api/' 
  : 'http://localhost:5001/api/';

export const URLEndPoints = {
  baseUrl: BASE_URL,

  // ============ PUBLIC APIs (Pre-login) ============
  cityCodes: `${BASE_URL}city-codes`,
  vehicleTypes: `${BASE_URL}vehicle-types`,
  enquiry: `${BASE_URL}enquiry`,

  // ============ AUTHENTICATION APIs ============
  sendOtp: `${BASE_URL}auth/send-otp`,
  verifyOtp: `${BASE_URL}auth/verify-otp`,
  registerUser: `${BASE_URL}auth/register-user`,
  loginUser: `${BASE_URL}auth/login-user`,
  registerPartner: `${BASE_URL}partner/auth/register`,
  loginPartner: `${BASE_URL}partner/auth/login`,
  registerAdmin: `${BASE_URL}admin/auth/register`,
  loginAdmin: `${BASE_URL}admin/auth/login`,

  // ============================================
  // CUSTOMER (USER) MODULE APIs
  // ============================================
  
  // Profile
  userProfile: `${BASE_URL}user/profile`,
  userUpdatePassword: `${BASE_URL}user/profile/password`,
  userUniqueOtp: `${BASE_URL}user/unique-otp`,
  userRegenerateOtp: `${BASE_URL}user/unique-otp/regenerate`,
  userRideSummary: `${BASE_URL}user/rides/summary`,
  userActiveRide: `${BASE_URL}user/rides/active`,
  userSpendSummary: `${BASE_URL}user/spend-summary`,
  userSavedPlaces: `${BASE_URL}user/saved-places`,
  userEmergencyContacts: `${BASE_URL}user/emergency-contacts`,
  userReferralCode: `${BASE_URL}user/referral-code`,
  userApplyReferral: `${BASE_URL}user/referral/apply`,
  userSupportTickets: `${BASE_URL}user/support-tickets`,
  userTicketMessages: (id: string) => `${BASE_URL}user/support-tickets/${id}/messages`,
  userUploadImage: `${BASE_URL}user/profile/image`,

  // User Ride Module
  userInitiatePayment: `${BASE_URL}user/rides/initiate-payment`,
  userVerifyPayment: `${BASE_URL}user/rides/verify-payment`,
  userActivePaymentIntent: `${BASE_URL}user/rides/active-intent`,
  userCreateRide: `${BASE_URL}user/rides/new-ride`,
  userManualRide: `${BASE_URL}user/rides/manual`,
  userEstimateFare: `${BASE_URL}user/rides/estimate-fare`,
  userValidateCoupon: `${BASE_URL}user/rides/validate-coupon`,
  userAllRides: `${BASE_URL}user/rides/all-rides`,
  userRideById: (id: string) => `${BASE_URL}user/rides/rideby/${id}`,
  userCancelRide: (id: string) => `${BASE_URL}user/rides/${id}/cancel`,
  userCompleteRide: (id: string) => `${BASE_URL}user/rides/${id}/complete`,

  // ============================================
  // PARTNER (CAPTAIN) MODULE APIs
  // ============================================
  
  partnerProfile: `${BASE_URL}partner/profile`,
  partnerLocation: `${BASE_URL}partner/location`,
  partnerOnlineStatus: `${BASE_URL}partner/online-status`,
  partnerDashboard: `${BASE_URL}partner/dashboard`,
  partnerVehicle: `${BASE_URL}partner/vehicle`,
  partnerRides: `${BASE_URL}partner/rides`,
  partnerAvailableRides: `${BASE_URL}partner/rides/available`,
  partnerAcceptRide: (id: string) => `${BASE_URL}partner/rides/${id}/accept`,
  partnerRideStatus: (id: string) => `${BASE_URL}partner/rides/${id}/status`,
  partnerRideById: (id: string) => `${BASE_URL}partner/rides/${id}`,
  partnerRateRide: (id: string) => `${BASE_URL}partner/rides/${id}/rate`,
  partnerEarnings: `${BASE_URL}partner/earnings`,
  partnerAnalytics: `${BASE_URL}partner/analytics`,
  partnerDocuments: `${BASE_URL}partner/documents`,
  partnerFeedback: `${BASE_URL}partner/feedback`,
  partnerAttachments: `${BASE_URL}partner/attachments`,
  partnerNotifications: `${BASE_URL}partner/notifications`,
  partnerReadNotification: (id: string) => `${BASE_URL}partner/notifications/${id}/read`,
  partnerSupportTickets: `${BASE_URL}partner/support-tickets`,
  partnerTicketMessages: (id: string) => `${BASE_URL}partner/support-tickets/${id}/messages`,
  partnerUploadImage: `${BASE_URL}partner/profile/image`,

  // ============================================
  // VENDOR MODULE APIs
  // ============================================
  vendorDashboard: `${BASE_URL}vendor/dashboard`,
  vendorProfile: `${BASE_URL}vendor/profile`,
  vendorVehicles: `${BASE_URL}vendor/vehicles`,
  vendorPartners: `${BASE_URL}vendor/partners`,
  vendorAttachments: `${BASE_URL}vendor/attachments`,
  vendorUploadAttachment: `${BASE_URL}vendor/attachments/upload`,
  vendorRides: `${BASE_URL}vendor/rides`,
  vendorRideById: (id: string) => `${BASE_URL}vendor/rides/${id}`,
  vendorEarnings: `${BASE_URL}vendor/earnings`,
  vendorAnalytics: `${BASE_URL}vendor/analytics`,

  // ============ PAYMENT (RAZORPAY) ============
  paymentInitiate: `${BASE_URL}payment/razorpay/initiate`,
  paymentVerify: `${BASE_URL}payment/razorpay/verify`,
  paymentTransactions: `${BASE_URL}payment/razorpay/transactions`,
  paymentTransactionById: (id: string) => `${BASE_URL}payment/razorpay/transactions/${id}`,

  // ============ UPLOAD ============
  uploadPresignedUrl: `${BASE_URL}upload/presigned-url`,

  // ============ LOOKUP ============
  lookupPartners: `${BASE_URL}lookup/partners`,

  // ============================================
  // UTILITIES / LEGACY
  // ============================================
  userRateRide: (id: string) => `${BASE_URL}user/rides/${id}/rate`,
  ratings: `${BASE_URL}ratings`,
} as const;

