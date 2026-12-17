export default {
  devIndicators: false,
  experimental: { cpus: 2 },
  async headers() {
    return [
      {
        source: "/Shailesh_Gupta_CV.pdf",
        headers: [
          {
            key: "Content-Disposition",
            value: 'attachment; filename="Shailesh_Gupta_CV.pdf"',
          },
        ],
      },
    ];
  },
};
