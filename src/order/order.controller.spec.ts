import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let controller: OrderController;
  let orderService: { create: jest.Mock; findAll: jest.Mock; findOne: jest.Mock };

  beforeEach(async () => {
    orderService = { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: orderService }],
    }).compile();

    controller = module.get<OrderController>(OrderController);
  });

  it('finaliza a compra do cliente', async () => {
    const dto = { items: [], freight: 0, cardPayments: [] } as any;
    orderService.create.mockResolvedValue({ id: 1 });

    await expect(controller.create(1, dto)).resolves.toEqual({ id: 1 });
    expect(orderService.create).toHaveBeenCalledWith(1, dto);
  });

  it('lista os pedidos do cliente', async () => {
    orderService.findAll.mockResolvedValue([]);

    await expect(controller.findAll(1)).resolves.toEqual([]);
    expect(orderService.findAll).toHaveBeenCalledWith(1);
  });

  it('busca um pedido do cliente', async () => {
    orderService.findOne.mockResolvedValue({ id: 10 });

    await expect(controller.findOne(1, 10)).resolves.toEqual({ id: 10 });
    expect(orderService.findOne).toHaveBeenCalledWith(1, 10);
  });
});
