import React, { useState } from 'react';
import { Download, Smartphone, X, Share, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onOpenWidgetStudio?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ onOpenWidgetStudio }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <button
        type="button"
        onClick={onOpenWidgetStudio}
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
      >
        <Smartphone className="w-4 h-4" />
        <span>Mở Widget</span>
      </button>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Cài ra màn hình</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>{isIOS ? 'Thêm vào iPhone' : 'Cài ứng dụng'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1B19] border border-neutral-200 dark:border-neutral-800 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="pwa-guide-title" className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                  Cài Lịch Việt ra màn hình chính
                </h3>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Chạy toàn màn hình như ứng dụng Store và dùng ngoại tuyến không cần mạng.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Đóng hướng dẫn"
                className="p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-neutral-700 dark:text-neutral-300">
              {isIOS ? (
                <ol className="space-y-3 list-decimal list-inside">
                  <li className="flex items-start gap-2">
                    <Share className="w-4 h-4 mt-0.5 text-red-700 shrink-0" />
                    <span>Nhấn biểu tượng <strong>Chia sẻ (Share)</strong> ở thanh công cụ Safari.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <PlusSquare className="w-4 h-4 mt-0.5 text-red-700 shrink-0" />
                    <span>Cuộn xuống và chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.</span>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5 list-decimal list-inside">
                  <li>Trên <strong>Chrome / Edge (Android &amp; Desktop)</strong>, nhấn biểu tượng cài đặt trên thanh địa chỉ hoặc menu <strong>⋮</strong>.</li>
                  <li>Chọn <strong>Cài đặt ứng dụng / Thêm vào màn hình chính</strong>.</li>
                  <li>Trên <strong>iPhone / iPad (Safari)</strong>, nhấn Chia sẻ &rarr; <strong>Thêm vào MH chính</strong>.</li>
                </ol>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              {onOpenWidgetStudio && (
                <button
                  type="button"
                  onClick={() => {
                    setShowGuide(false);
                    onOpenWidgetStudio();
                  }}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap min-h-[40px] cursor-pointer"
                >
                  Tùy chỉnh Widget
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 whitespace-nowrap min-h-[40px] cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
