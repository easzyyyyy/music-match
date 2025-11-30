import { useEffect } from "react";

export default function Redirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (window.opener && token) {
      window.opener.postMessage({ token }, "*");
      window.close();
    }
  }, []);

  return null;
}
