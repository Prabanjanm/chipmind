module alu (
    input  [7:0] a,
    input  [7:0] b,
    input  [1:0] op,
    output [7:0] y,
    output       carry
);

    wire [7:0] b_mod = b ^ {8{op[0]}};
    wire [8:0] sum = a + b_mod + op[0];

    assign y = op[1] ? (op[0] ? (a ^ b) : (a & b)) : sum[7:0];
    assign carry = ~op[1] & (sum[8] ^ op[0]);

endmodule
