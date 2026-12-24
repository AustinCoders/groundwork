import { exportFileName } from "@/lib/account/accountPage";
import { exportMyData } from "@/lib/account/session";

export function downloadMyData() {
  const blob = new Blob([exportMyData()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = exportFileName(new Date());
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
