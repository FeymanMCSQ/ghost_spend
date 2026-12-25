import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#09090B",
          borderRadius: 38,
        }}
      >
        <svg
          width="140"
          height="140"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M9 15C9 10.8579 12.134 7.5 16 7.5C19.866 7.5 23 10.8579 23 15V23.5L20.3333 21.4L17.6667 23.5L16 22.1L14.3333 23.5L11.6667 21.4L9 23.5V15Z"
            fill="#FAFAFA"
          />
          <rect x="12.5" y="13.2" width="2.2" height="3.2" rx="1.1" fill="#09090B" />
          <rect x="17.3" y="13.2" width="2.2" height="3.2" rx="1.1" fill="#09090B" />
          <circle cx="24.5" cy="7.5" r="3" fill="#E11D48" stroke="#09090B" strokeWidth="1.4" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
