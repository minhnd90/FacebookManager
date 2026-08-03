export interface LocaleTexts {
  appTitle: string;
  sidePanelTitle: string;
  pageHeading: string;
  openSidePanelButton: string;
  scanFriendsButton: string;
  scanStatusLabel: string;
  featureDisabledButtonLabel: string;
  featureDisabledMessage: string;
  uidLabel: string;
  uidNotFoundMessage: string;
  backgroundStatusReason: string;
  uidResolveError: string;
  extensionInstalled: string;
  contentScriptLoaded: string;
  popupOpenPanelError: string;
  popupRenderUidError: string;
  sidePanelRenderUidError: string;
  uiRenderAccountInfoFailed: string;
  backgroundReceivedMessage: string;
  backgroundFailedResolveUid: string;
  facebookServiceGetUIDError: string;
  facebookServiceGetCurrentUIDError: string;
}

export const vi: LocaleTexts = {
  appTitle: 'Quản lý Facebook',
  sidePanelTitle: 'Bảng bên Quản lý Facebook',
  pageHeading: 'Quản lý Facebook',
  openSidePanelButton: 'Mở Side Panel',
  scanFriendsButton: 'Bắt đầu quét Bạn bè',
  scanStatusLabel: 'Đang quét...',
  featureDisabledButtonLabel: 'Chức năng đã bị vô hiệu hóa',
  featureDisabledMessage: 'Tính năng kết nối với Facebook đã bị loại bỏ khỏi tiện ích này.',
  uidLabel: 'UID:',
  uidNotFoundMessage: 'Không tìm thấy UID. Vui lòng đăng nhập Facebook trong tab.',
  backgroundStatusReason: 'Tích hợp Facebook đã bị loại bỏ.',
  uidResolveError: 'Không thể xác định UID.',
  extensionInstalled: 'Tiện ích đã được cài đặt',
  contentScriptLoaded: 'Kịch bản nội dung đã được tải; tích hợp Facebook đã bị vô hiệu hóa.',
  popupOpenPanelError: 'Không thể mở bảng bên:',
  popupRenderUidError: 'Không thể hiển thị UID',
  sidePanelRenderUidError: 'Không thể hiển thị UID',
  uiRenderAccountInfoFailed: 'Không thể hiển thị thông tin tài khoản',
  backgroundReceivedMessage: 'Đã nhận tin nhắn:',
  backgroundFailedResolveUid: 'Xử lý UID thất bại:',
  facebookServiceGetUIDError: 'Lấy UID từ background thất bại',
  facebookServiceGetCurrentUIDError: 'Lấy UID hiện tại thất bại',
};
