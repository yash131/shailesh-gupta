export default {
  devIndicators: false,
  experimental: { cpus: 2 },
  async headers() {
    // Expose only the public commit identifier for deployment verification.
    const revision = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12);
    const versionHeaders = revision && /^[a-f0-9]{12}$/i.test(revision)
      ? [{ key: "X-Portfolio-Revision", value: revision }]
      : [];
    return [
      { source: "/", headers: versionHeaders },
      {
        source: "/Shailesh_Gupta_CV.pdf",
        headers: [
          ...versionHeaders,
          {
            key: "Content-Disposition",
            value: 'attachment; filename="Shailesh_Gupta_CV.pdf"',
          },
        ],
      },
    ];
  },
};
