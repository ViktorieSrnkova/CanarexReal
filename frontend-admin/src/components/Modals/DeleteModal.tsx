import { Modal } from "antd";

type Props = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isListing?: boolean;
};

const DeleteConfirmModal: React.FC<Props> = ({
  open,
  onConfirm,
  onCancel,
  isListing,
}) => {
  return (
    <Modal
      open={open}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="Smazat"
      cancelText="Zrušit"
      okButtonProps={{ danger: true }}
      centered
    >
      {isListing
        ? "Opravdu chceš smazat tento inzerát?"
        : "Opravdu chceš smazat tuto zajímavost?"}
    </Modal>
  );
};

export default DeleteConfirmModal;
