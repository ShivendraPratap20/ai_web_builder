import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { SiteRenderer } from "../siteRenderer";
import api from "../api/axios";

export default function PreviewPage() {
  const { projectId } = useParams();
  const { data: blueprint, isLoading, isError } = useQuery({
    queryKey: ["blueprint"],
    queryFn: async () => {
        const data = api.get(`/project/${projectId}/blueprint`);
        return data;
    }
  });

  if (isLoading) return <p>Loading…</p>;
  if (isError || !blueprint) return <p>Could not load the website.</p>;

  return (
    <SiteRenderer
      blueprint={blueprint}
      basePath={`/preview/${projectId}`}
      onFormSubmit={(p) => axios.post(`/api/project/${projectId}/inquiry`, p)}
    />
  );
}