# 01.1 输入嵌入与残差连接

> [大模型架构笔记](../gpt2.md) · [Zachary Huang 英文原片 01:31](https://www.youtube.com/watch?v=CRHeytFA65g&t=91s)

GPT-2 Small 由 12 层 Transformer Block 组成，每层有 12 个注意力头，隐藏维度为 768。以一次输入 11 个 token 为例，省略 batch 维后，**每层的输入和输出都是 `[11, 768]`**。其中 11 是序列长度，768 是每个位置的特征维度。

## 输入矩阵

> The cat sat on the mat because it was tired.

按 GPT-2 的分词方式，这句话包含 11 个 token，句号单独占一个位置。下文的位置编号从 1 开始，表中省略了部分 token 开头的空格。

```text
位置   1    2    3    4   5    6    7        8   9    10     11
内容   The  cat  sat  on  the  mat  because  it  was  tired  .
```

![句子切成 11 个 token，金框标着 cat 和 it](./images/01-tokens.png)

*[02:57 中配](https://www.bilibili.com/video/BV1dDCVzoEPp/?t=177) · 图中每列对应一个 token。`cat` 位于第 2 个位置，`it` 位于第 8 个位置。下文的矩阵按行存放 token。*

分词器输出 11 个整数 ID。GPT-2 根据每个 token 的 ID 和位置分别查询两张表。

- **词嵌入矩阵**的形状为 `[50257, 768]`。每个 ID 对应其中一行。
- **位置嵌入矩阵**的形状为 `[1024, 768]`。长度为 11 的输入使用前 11 行。

两组向量按位置逐项相加，得到第一层的输入 X。

```text
TokenEmbedding(ids)       [11, 768]
PositionEmbedding(pos)    [11, 768]
X = 词嵌入 + 位置嵌入      [11, 768]
```

例如，`X` 的第 8 行等于 `it` 的词向量加上第 8 个位置的位置向量。如果把第 2 个 token 从 `cat` 换成 `dog`，第 8 行的初始值保持不变。前文对 `it` 的影响从自注意力计算开始。

## 单层结构

每个 Block 包含多头自注意力（Attention）和前馈网络（FFN，图中标为 MLP）。GPT-2 采用 **Pre-LN** 结构，两个子层都先对输入做 LayerNorm，再将计算结果与归一化前的输入相加。

![GPT-2 的单层结构和两次残差相加](./images/01-block.png)

*[12:56 中配](https://www.bilibili.com/video/BV1dDCVzoEPp/?t=776) · 左侧竖线表示残差流。两个加号分别对应 Attention 和 FFN 的残差连接，右侧的 ×12 表示这样的 Block 共 12 层。*

设本层输入为 X，第一次残差相加的结果为 Y，整层输出为 Z。推理时，两次残差连接的计算过程如下。

```text
Y = X + Attention(LN₁(X))
Z = Y + FFN(LN₂(Y))
```

1. **Attention** 在不同位置之间传递信息。计算第 8 行时，`it` 可以读取前 8 个位置的内容，其中包括 `cat`。注意力输出加回 X，得到 Y。
2. **FFN** 对 Y 的每一行独立计算。第 8 行已经包含上下文信息，FFN 只需要对该行的特征做变换。输出加回 Y，得到 Z。

这两次相加都要求对应位置的特征维度一致。因此即使子层内部拆分了注意力头或扩展了特征维度，最终也要恢复到 `[11, 768]`。

## 层数与注意力头数

GPT-2 Small 的层数和头数恰好都是 12，二者对应不同的计算方式。

- **12 层**按顺序执行。上一层的 Z 是下一层的 X，各层使用各自的权重。
- **每层 12 个头**可以并行计算。每个头处理全部 11 个位置，单头维度为 `768 ÷ 12 = 64`。

以第 8 行为例，每个头会独立计算 `it` 对前 8 个位置的权重。具体的矩阵运算见[多头自注意力](./01-attention.md)。
