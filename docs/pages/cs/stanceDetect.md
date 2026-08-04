# 从零开始的异世界补全
## PyTorch相关
- 图像 batch 常见形状：
```text
[batch_size, channels, height, width] [B, C, H, W]
```
- `Dataset` 管一条样本怎么取。
- `DataLoader` 管怎么组成 batch、是否 shuffle。
- `nn.Module` 管数据进来以后怎么算。

- 训练固定顺序：
```text
前向传播 -> 计算 loss -> optimizer.zero_grad() -> loss.backward() -> optimizer.step()
```

- 模型保存,加载
```python
torch.save(
    {
        "model_state_dict": model.state_dict(), //保存模型权重
        "optimizer_state_dict": optimizer.state_dict(), //保存优化器状态，方便断点续训
        "epoch": epoch,
        "test_acc": test_acc,
    },
    path,
)
checkpoint = torch.load(path, map_location=device)	// 避免cpu/gpu不匹配
model.load_state_dict(checkpoint["model_state_dict"])
```

- 学习率衰减
```python
scheduler = torch.optim.lr_scheduler.StepLR(optimizer, step_size=2, gamma=0.5)
scheduler.step()	
```

- TensorBoard

```python
writer = SummaryWriter(log_dir="src/day08_training_tools/runs/day8_mnist_mlp")
writer.add_scalar("epoch/train_loss", train_loss, epoch)
writer.add_scalar("epoch/test_acc", test_acc, epoch)
writer.close()

tensorboard --logdir runs
```
