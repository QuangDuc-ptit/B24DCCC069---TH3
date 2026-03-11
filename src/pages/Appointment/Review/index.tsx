import { type Review as ReviewType } from '@/models/appointment';
import { Button, Card, Empty, Input, List, Modal, Rate, Select, Space, Tag, message } from 'antd';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useModel } from 'umi';
import ReviewForm from './Form';

const ReviewPage = () => {
	const {
		reviews,
		loadReviews,
		bookings,
		loadBookings,
		employees,
		loadEmployees,
		services,
		loadServices,
		replyReview,
		getEmployeeAverageRating,
	} = useModel('appointment');

	const [visible, setVisible] = useState(false);
	const [replyVisible, setReplyVisible] = useState(false);
	const [currentReview, setCurrentReview] = useState<ReviewType | null>(null);
	const [replyText, setReplyText] = useState('');
	const [filterEmployee, setFilterEmployee] = useState<string>('');

	useEffect(() => {
		loadReviews();
		loadBookings();
		loadEmployees();
		loadServices();
	}, []);

	const completedBookings = bookings.filter(
		(b) => b.status === 'completed' && !reviews.some((r) => r.bookingId === b.id),
	);

	const filteredReviews = filterEmployee
		? reviews.filter((r) => r.employeeId === filterEmployee)
		: reviews;

	const handleReply = () => {
		if (currentReview && replyText.trim()) {
			replyReview(currentReview.id, replyText.trim());
			message.success('Phản hồi thành công!');
			setReplyVisible(false);
			setReplyText('');
			setCurrentReview(null);
			loadReviews();
		}
	};

	return (
		<div>
			<Space style={{ marginBottom: 16 }} wrap>
				{completedBookings.length > 0 && (
					<Button type='primary' onClick={() => setVisible(true)}>
						Đánh giá dịch vụ
					</Button>
				)}
				<Select
					placeholder='Lọc theo nhân viên'
					style={{ width: 200 }}
					allowClear
					value={filterEmployee || undefined}
					onChange={(val) => setFilterEmployee(val || '')}
					options={employees.map((e) => ({ value: e.id, label: e.name }))}
				/>
			</Space>

			<div style={{ marginBottom: 24 }}>
				<h3>Đánh giá trung bình theo nhân viên</h3>
				<Space wrap>
					{employees.map((emp) => {
						const avg = getEmployeeAverageRating(emp.id);
						const empReviews = reviews.filter((r) => r.employeeId === emp.id);
						return (
							<Card key={emp.id} size='small' style={{ width: 220 }}>
								<div style={{ fontWeight: 600, marginBottom: 4 }}>{emp.name}</div>
								{avg > 0 ? (
									<>
										<Rate disabled value={avg} allowHalf style={{ fontSize: 14 }} />
										<div>
											{avg}/5 ({empReviews.length} đánh giá)
										</div>
									</>
								) : (
									<div style={{ color: '#999' }}>Chưa có đánh giá</div>
								)}
							</Card>
						);
					})}
				</Space>
			</div>

			{filteredReviews.length === 0 ? (
				<Empty description='Chưa có đánh giá nào' />
			) : (
				<List
					dataSource={filteredReviews.sort(
						(a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
					)}
					renderItem={(review) => {
						const emp = employees.find((e) => e.id === review.employeeId);
						const svc = services.find((s) => s.id === review.serviceId);
						return (
							<List.Item>
								<Card style={{ width: '100%' }}>
									<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
										<Space>
											<strong>{review.customerName}</strong>
											<Tag color='blue'>{svc?.name || '-'}</Tag>
											<Tag color='green'>{emp?.name || '-'}</Tag>
										</Space>
										<span style={{ color: '#999' }}>
											{moment(review.createdAt).format('DD/MM/YYYY HH:mm')}
										</span>
									</div>
									<Rate disabled value={review.rating} style={{ marginBottom: 8 }} />
									<p>{review.comment}</p>
									{review.employeeReply ? (
										<div
											style={{
												backgroundColor: '#f6f6f6',
												padding: '8px 12px',
												borderRadius: 4,
												marginTop: 8,
											}}
										>
											<strong>Phản hồi từ {emp?.name}:</strong>
											<p style={{ margin: '4px 0 0 0' }}>{review.employeeReply}</p>
										</div>
									) : (
										<Button
											size='small'
											type='dashed'
											onClick={() => {
												setCurrentReview(review);
												setReplyVisible(true);
											}}
										>
											Phản hồi
										</Button>
									)}
								</Card>
							</List.Item>
						);
					}}
				/>
			)}

			<Modal
				destroyOnClose
				footer={false}
				title='Đánh giá dịch vụ'
				visible={visible}
				onCancel={() => setVisible(false)}
				width={600}
			>
				<ReviewForm
					completedBookings={completedBookings}
					onClose={() => {
						setVisible(false);
						loadReviews();
					}}
				/>
			</Modal>

			<Modal
				title='Phản hồi đánh giá'
				visible={replyVisible}
				onCancel={() => {
					setReplyVisible(false);
					setReplyText('');
				}}
				onOk={handleReply}
				okText='Gửi phản hồi'
				cancelText='Hủy'
			>
				<p>
					Phản hồi cho đánh giá của <strong>{currentReview?.customerName}</strong>:
				</p>
				<Input.TextArea
					rows={4}
					value={replyText}
					onChange={(e) => setReplyText(e.target.value)}
					placeholder='Nhập phản hồi...'
				/>
			</Modal>
		</div>
	);
};

export default ReviewPage;
