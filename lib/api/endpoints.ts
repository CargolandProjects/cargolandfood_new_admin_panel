export const API_ROUTES = {
  stats: {
    dashboard: "/dashboard",
  },

  vendor: {
    allVendorStats: "/vendors/stats",
    vendorDashboardData: (vendorId: string) =>
      `/vendors/get-vendor-dashboard-management/${vendorId}`,
    registerVendor: "/vendors/register-vendor",
    getVendor: (vendorId: string) => `/vendors/${vendorId}`,
    CreateVendorMenu: (vendorId: string) => `/vendors/create-menu/${vendorId}`,
    editVendorMenu: (vendorId: string, menuId: string) =>
      `/vendors/edit-menu/${vendorId}/${menuId}`,
    getVendorMenu: (vendorId: string) => `/vendors/get-menus/${vendorId}`,
    getVendorMenuItem: (vendorId: string, menuId: string) =>
      `/vendors/get-menu/${vendorId}/${menuId}`,
    deleteVendorMenuItem: (vendorId: string, menuId: string) =>
      `/vendors/delete-menu/${vendorId}/${menuId}`,
    getActiveVendors: "/vendors/approved-requests",
    getPendingVendors: "/vendors/pending-requests",
    getDeclinedVendors: "/vendors/declined-requests",
    approveRequest: (vendorId: string) => `/vendors/${vendorId}/approve`,
    rejectRequest: (vendorId: string) => `/vendors/${vendorId}/reject`,
    toggleStatus: (vendorId: string) => `/vendors/${vendorId}/toggle-status`,
  },
  cuisines: {
    getOrAddCuisines: "/cuisines",
  },
  image: {
    upload: "/upload",
    delete: (publicId: string) => `/upload/${publicId}`,
  },
  promo: {
    getPromoStats: "/promotions/stats",
    createPromo: (vendorId: string) => `/promotions/${vendorId}`,
    updatePromo: (vendorId: string, promoId: string) =>
      `/promotions/${vendorId}/${promoId}`,
    vendorPromotions: (vendorId: string) =>
      `/promotions/get-all/promotions/${vendorId}`,
    activePromoVendors: "/promotions/get-all/active-promotions",
    getPromoById: (vendorId: string, promoId: string) =>
      `/promotions/get/promotions/${vendorId}/${promoId}`,
    activatePromo: (vendorId: string, promoId: string) =>
      `/promotions/activate/${vendorId}/${promoId}`,
    deactivatePromo: (vendorId: string, promoId: string) =>
      `/promotions/deactivate/${vendorId}/${promoId}`,
    deletePromotion: (vendorId: string, promoId: string) =>
      `/promotions/delete/promotions/${vendorId}/${promoId}`,
  },
  coupon: {
    createCoupon: "/promotions/create/promotion-coupon",
    getAllCoupons: "/promotions/get-all/coupons",
    getCouponById: (couponId: string) =>
      `/promotions/get-coupon-by-id/coupons/${couponId}`,
  },
  campaigns: {
    getVendors: "/campaigns/vendors-in-zone",
    allNotifications: "/campaigns/get-all-push-notifications",
    createpushhNotif: "/campaigns/create-push-notification",
    campaignStats: "/campaigns/get-campaign-stats-notifications",
  },
  transactions: {
    transactionStats: "/campaigns/get-transaction-stats",
    allTransactions: "/campaigns/get-transaction-management",
    vendorPromoStats: "/campaigns/get-vendor-promo-dashboard-stats",
    vendorPromoData: "/campaigns/get-active-vendor-promotions",
    analyticsData: "/campaigns/get-vendor-analytics-dashboard",
  },
  users: {
    userAcquisition: "/campaigns/get-user-acquisition-analytics-dashboard",
    userAcquisitionAds: "/campaigns/get-user-ads-analytics-dashboard",
    allUsers: "/campaigns/get-all-users-dashboard",
  },
  orders: {
    orderStats: "/orders/stats",
    getAllOrders: "/orders",
  },
  riders: {
    allRiders: "/riders",
    riderStats: "/riders/stats",
    allPendingRiders: "/riders/pending",
    allApprovedRiders: "/riders/approved",
    allDeclinedRiders: "/riders/declined",
    registerRider: "/riders/register-rider",
    riderById: (riderId: string) => `/riders/${riderId}`,
    riderDetailsDashboard: (riderId: string) =>
      `/riders/get-rider-dashboard-management/${riderId}`,
    appproveRider: (riderId: string) => `/riders/${riderId}/approve`,
    rejectRider: (riderId: string) => `/riders/${riderId}/reject`,
    suspendRider: (riderId: string) => `/riders/${riderId}/suspend`,
  },
  zone: {
    getAllZones: "/zones",
    zonesStats: "/zones/stats",
    createZone: "/zones",
    toggleZone: (zoneId: string) => `/zones/${zoneId}/toggle-status`,
    updatePriority: (zoneId: string) => `/zones/${zoneId}/priority`,
    deleteZone: (zoneId: string) => `/zones/${zoneId}`,
  },
};
