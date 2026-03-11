import { type Booking } from '@/models/appointment';
import { Button, Form, Input, Rate, Select, message } from 'antd';
import { useModel } from 'umi';

interface ReviewFormProps {
	completedBookings: Booking[];
	onClose: () => void;
}

const ReviewForm = ({ completedBookings, onClose }: ReviewFormProps) => {
	const { addReview, employees, services } = useModel('appointment');
	const [form] = Form.useForm();

	const selectedBookingId = Form.useWatch('bookingId', form);
	const selectedBooking = completedBookings.find((b) => b.id === selectedBookingId);

	const onFinish = (values: any) => {
		const booking = completedBookings.find((b) => b.id === values.bookingId);
		if (!booking) return;

		addReview({
			bookingId: booking.id,
			employeeId: booking.employeeId,
			serviceId: booking.serviceId,
			customerName: booking.customerName,
			rating: values.rating,
			comment: values.comment || '',
		});
		message.success('Đánh giá thành công!');
		onClose();
	};

	return (
		<Form form={form} layout='vertical' onFinish={onFinish}>
			<Form.Item
				label='Chọn lịch hẹn đã hoàn thành'
				name='bookingId'
				rules={[{ required: true, message: 'Vui lòng chọn lịch hẹn!' }]}
			>
				<Select
					placeholder='Chọn lịch hẹn'
					options={completedBookings.map((b) => {
						const emp = employees.find((e) => e.id === b.employeeId);
						const svc = services.find((s) => s.id === b.serviceId);
						return {
							value: b.id,
							label: `${b.customerName} - ${svc?.name || ''} - ${emp?.name || ''} (${b.date})`,
						};
					})}
				/>
			</Form.Item>

			{selectedBooking && (
				<div style={{ marginBottom: 16, padding: '8px 12px', backgroundColor: '#f0f5ff', borderRadius: 4 }}>
					<div>
						Khách hàng: <strong>{selectedBooking.customerName}</strong>
					</div>
					<div>
						Nhân viên:{' '}
						<strong>{employees.find((e) => e.id === selectedBooking.employeeId)?.name}</strong>
					</div>
					<div>
						Dịch vụ:{' '}
						<strong>{services.find((s) => s.id === selectedBooking.serviceId)?.name}</strong>
					</div>
				</div>
			)}

			<Form.Item
				label='Đánh giá'
				name='rating'
				rules={[{ required: true, message: 'Vui lòng đánh giá!' }]}
			>
				<Rate />
			</Form.Item>

			<Form.Item label='Nhận xét' name='comment'>
				<Input.TextArea rows={4} placeholder='Nhập nhận xét của bạn...' />
			</Form.Item>

			<div className='form-footer'>
				<Button htmlType='submit' type='primary'>
					Gửi đánh giá
				</Button>
				<Button onClick={onClose} style={{ marginLeft: 8 }}>
					Hủy
				</Button>
			</div>
		</Form>
	);
};

export default ReviewForm;
