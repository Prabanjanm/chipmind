module alu_test(
    input [3:0] a,
    input [3:0] b,
    input [1:0] op,
    output [3:0] result
);
    wire [3:0] b_mod = b ^ {4{op[0]}};
    wire [3:0] arith = a + b_mod + op[0];
    wire [3:0] logic_op = op[0] ? (a | b) : (a & b);

    assign result = op[1] ? logic_op : arith;
endmodule
