export default function PcbViewer({ src, title = "PCB viewer" }) {
  return (
    <iframe
      title={title}
      src={src}
      style={{ overflow: "hidden", border: "none", width: "100%", height: 600 }}
      scrolling="no"
      allowFullScreen
    />
  );
}
