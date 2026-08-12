module alu_test(
    input [3:0] a,
    input [3:0] b,
    input [1:0] op,
    output [3:0] result
);

    wire [3:0] add_res = a + b;
    wire [3:0] sub_res = a - b;
    wire [3:0] and_res = a & b;
    wire [3:0] or_res  = a | b;

    assign result = op[1] ? (op[0] ? or_res : and_res) : (op[0] ? sub_res : add_res);

endmodule
