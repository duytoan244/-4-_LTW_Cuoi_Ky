import Invoice from '../models/Invoice.model.js';
import Contract from '../models/Contract.model.js';
import Room from '../models/Room.model.js';


export const createBulkInvoices = async (req, res, next) => {
  try {
    const { month, year, records } = req.body;
    const m = Number(month);
    const y = Number(year);
 
    if (!Array.isArray(records) || records.length === 0 || !m || !y) {
      return res.status(400).json({ message: 'Dữ liệu gửi lên không hợp lệ.' });
    }
 
    const created = [];
    const errors = [];
 
    for (const row of records) {
      try {
        const oldElectric = Number(row.oldElectric);
        const newElectric = Number(row.newElectric);
        const oldWater = Number(row.oldWater);
        const newWater = Number(row.newWater);
 
     
        if ([oldElectric, newElectric, oldWater, newWater].some(Number.isNaN)) {
          errors.push({ roomId: row.roomId, message: 'Chỉ số điện nước không hợp lệ!' });
          continue;
        }
        if (newElectric < oldElectric || newWater < oldWater) {
          errors.push({ roomId: row.roomId, message: 'Chỉ số mới không được nhỏ hơn chỉ số cũ!' });
          continue;
        }
 
     
        const contract = await Contract.findOne({ roomId: row.roomId, status: 'Hiệu lực' });
        if (!contract) {
          errors.push({ roomId: row.roomId, message: 'Phòng chưa có hợp đồng hiệu lực!' });
          continue;
        }
 
     
        const existed = await Invoice.exists({ roomId: row.roomId, month: m, year: y });
        if (existed) {
          errors.push({ roomId: row.roomId, message: `Phòng đã có hóa đơn tháng ${m}/${y}` });
          continue;
        }
 
   
        const electricPrice = contract.electricPrice;
        const waterPrice = contract.waterPrice;
        const serviceFee = contract.serviceFee || 0;
        const roomRent = contract.monthlyRent;
 
        const electricCost = (newElectric - oldElectric) * electricPrice;
        const waterCost = (newWater - oldWater) * waterPrice;
        const totalAmount = roomRent + electricCost + waterCost + serviceFee;
 
        const invoice = await Invoice.create({
          roomId: row.roomId,
          contractId: contract._id,
          tenantId: contract.tenantId,
          month: m,
          year: y,
          oldElectric,
          newElectric,
          electricPrice,
          oldWater,
          newWater,
          waterPrice,
          roomRent,
          serviceFee,
          totalAmount
        });
 
        
        await Room.findByIdAndUpdate(row.roomId, {
          lastElectricIndex: newElectric,
          lastWaterIndex: newWater
        });
 
        created.push(invoice);
      } catch (rowError) {
      
        errors.push({
          roomId: row.roomId,
          message:
            rowError.code === 11000
              ? `Phòng đã có hóa đơn tháng ${m}/${y}`
              : rowError.message
        });
      }
    }
 
   
    if (created.length === 0) {
      return res.status(400).json({
        message: 'Không có hóa đơn nào được phát hành.',
        created: [],
        errors
      });
    }
 
    return res.status(201).json({
      message:
        errors.length > 0
          ? `Đã phát hành ${created.length} hóa đơn, ${errors.length} phòng bị lỗi.`
          : 'Phát hành hóa đơn hàng loạt thành công.',
      data: created,
      errors
    });
  } catch (error) {
    next(error);
  }
};


export const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('roomId', 'roomNumber')
      .populate('tenantId', 'fullName phone')
      .populate('contractId');
    if (!invoice) return res.status(404).json({ message: 'Không tìm thấy hóa đơn.' });
    
    if (req.user.role === 'tenant') {
      const invoiceTenantId = invoice.tenantId?._id
        ? invoice.tenantId._id.toString()
        : invoice.tenantId?.toString();

      const currentUserId = (req.user.id || req.user._id).toString();

      if (invoiceTenantId !== currentUserId) {
        return res.status(403).json({
          message: 'Bạn không có quyền xem hóa đơn này',
        });
      }
    }

    return res.status(200).json({ data: invoice });
  } catch (error) {
    next(error);
  }
};


export const getDashboardStats = async (req, res, next) => {
  try {
    const [roomStatusSummary, monthlyRevenue, unpaidRooms] = await Promise.all([
      Room.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Invoice.aggregate([
        { $match: { isPaid: true } },
        {
          $group: {
            _id: { month: '$month', year: '$year' },
            invoiceCount: { $sum: 1 },
            totalRevenue: { $sum: '$totalAmount' }
          }
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } }
      ]),
      Invoice.aggregate([
        { $match: { isPaid: false } },
        { $lookup: { from: 'rooms', localField: 'roomId', foreignField: '_id', as: 'room' } },
        { $unwind: '$room' },
        { $lookup: { from: 'users', localField: 'tenantId', foreignField: '_id', as: 'tenant' } },
        { $unwind: '$tenant' },
        {
          $project: {
            roomNumber: '$room.roomNumber',
            tenantName: '$tenant.fullName',
            tenantPhone: '$tenant.phone',
            month: 1,
            year: 1,
            totalAmount: 1
          }
        }
      ])
    ]);

    return res.status(200).json({ roomStatusSummary, monthlyRevenue, unpaidRooms });
  } catch (error) {
    next(error);
  }
};