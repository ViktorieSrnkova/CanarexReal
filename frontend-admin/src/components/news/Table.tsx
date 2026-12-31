import { Table, Switch } from "antd";
import type { ColumnsType } from "antd/es/table";
import Actions from "../Actions";
import type { NewsAdminItem } from "../../types/news";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { hasEditorContent } from "../../utils/hasEditorContent";

type Props = {
  data: NewsAdminItem[];
  onToggle: (id: number) => void;
  onEdit: (item: NewsAdminItem) => void;
  onDelete: (item: NewsAdminItem) => void;
};

const NewsTable: React.FC<Props> = ({ data, onToggle, onEdit, onDelete }) => {
  const truncate = (text: string, max = 10) =>
    text.length > max ? text.slice(0, max) + "..." : text;
  const API_URL = import.meta.env.VITE_API_URL;
  const columns: ColumnsType<NewsAdminItem> = [
    {
      title: "",
      width: 25,
      fixed: "left",
      onCell: () => ({
        style: {
          paddingLeft: 8,
          paddingRight: 4,
        },
      }),
      render: (_, record) => (
        <Actions<NewsAdminItem>
          value={record}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ),
    },
    {
      title: "Viditelné",
      dataIndex: "viditelnost",
      render: (_, record) => (
        <Switch
          checked={record.viditelnost}
          onChange={() => onToggle(record.id)}
        />
      ),
    },
    {
      title: "Obrázek",
      render: (_, r) => {
        const img = r.obrazky?.find((i) => i.poradi === 0);

        if (!img) return "—";

        return <img src={`${API_URL}/api/files/images/${img.id}`} width={80} />;
      },
    },
    {
      title: "CZ titulek",
      render: (_, r) => {
        const title = r.aktuality_preklady.find(
          (p) => p.jazyky_id === 2,
        )?.titulek;

        return truncate(title?.trim() ? title : "—");
      },
    },
    {
      title: "EN titulek",
      render: (_, r) => {
        const title = r.aktuality_preklady.find(
          (p) => p.jazyky_id === 1,
        )?.titulek;

        return truncate(title?.trim() ? title : "—");
      },
    },
    {
      title: "SK titulek",
      render: (_, r) => {
        const title = r.aktuality_preklady.find(
          (p) => p.jazyky_id === 3,
        )?.titulek;

        return truncate(title?.trim() ? title : "—");
      },
    },
    {
      title: "CZ text",
      render: (_, r) => {
        const content = r.aktuality_preklady.find(
          (p) => p.jazyky_id === 2,
        )?.text;

        return hasEditorContent(content) ? (
          <CheckOutlined style={{ color: "green" }} />
        ) : (
          <CloseOutlined style={{ color: "red" }} />
        );
      },
    },
    {
      title: "EN text",
      render: (_, r) => {
        const content = r.aktuality_preklady.find(
          (p) => p.jazyky_id === 1,
        )?.text;

        return hasEditorContent(content) ? (
          <CheckOutlined style={{ color: "green" }} />
        ) : (
          <CloseOutlined style={{ color: "red" }} />
        );
      },
    },
    {
      title: "SK text",
      render: (_, r) => {
        const content = r.aktuality_preklady.find(
          (p) => p.jazyky_id === 3,
        )?.text;

        return hasEditorContent(content) ? (
          <CheckOutlined style={{ color: "green" }} />
        ) : (
          <CloseOutlined style={{ color: "red" }} />
        );
      },
    },
  ];

  return (
    <>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        scroll={{ x: true }}
        pagination={{
          pageSize: 20,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50", "100"],
        }}
      />
    </>
  );
};

export default NewsTable;
